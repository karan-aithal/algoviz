// Names the algorithm from what the run did, not from what things are called.
// A wrong label is worse than none, so every rule wants to see the behaviour
// more than once. `line` of a snapshot is the line about to run.
import type { TraceNode } from "./types";
import type { Shape } from "./project";

export interface Snapshot {
  line: number;
  fns: string[]; // call stack, outermost first
  vars: Map<string, Shape>;
  nodes: Record<string, TraceNode>;
}

export interface Finding {
  id: string;
  name: string;
  why: string;
  lines: number[];
  variables: string[];
  /** two index variables that move over the same sequence */
  pointers?: { left: string; right: string; window: boolean };
}

type Item = number | string | boolean;

const INDEX = /([A-Za-z_]\w*)\s*\[\s*(?:\+\+|--)?\s*([A-Za-z_]\w*)\s*(?:\+\+|--)?\s*\]/g;

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
/** Values in order, with repeats in a row removed. */
const distinct = <T>(all: T[]) => all.filter((v, i) => i === 0 || !same(v, all[i - 1]));
const rising = (a: number[]) => a.every((v, i) => i === 0 || v >= a[i - 1]);
const falling = (a: number[]) => a.every((v, i) => i === 0 || v <= a[i - 1]);

function sequence(s: Shape | undefined): Item[] | undefined {
  if (s?.kind === "seq") return s.items;
  // a std::string reaches us as one scalar
  return s?.kind === "scalar" && typeof s.value === "string" && s.value.length > 1 ? [...s.value] : undefined;
}
const number = (s: Shape | undefined) => (s?.kind === "scalar" && typeof s.value === "number" ? s.value : undefined);

export function recognize(code: string, shots: Snapshot[]): Finding[] {
  const lines = code.split("\n");
  const found: Finding[] = [];
  const add = (f: Finding) => { if (!found.some((g) => g.id === f.id)) found.push(f); };
  const linesWith = (test: RegExp) => lines.flatMap((l, i) => (test.test(l) ? [i + 1] : []));
  const uses = (names: string[]) => linesWith(new RegExp(`\\b(${names.join("|")})\\b\\s*(\\[|\\.|=[^=])`)).slice(0, 8);

  // every state each variable went through
  const history = new Map<string, Shape[]>();
  for (const { vars } of shots) {
    for (const [name, s] of vars) {
      const all = history.get(name) ?? [];
      if (!same(all.at(-1), s)) all.push(s);
      history.set(name, all);
    }
  }
  const states = (name: string) => history.get(name) ?? [];
  const names = [...history.keys()];
  const recursive = shots.some((s) => new Set(s.fns).size < s.fns.length);
  const hasNodes = shots.some((s) => Object.keys(s.nodes).length > 0);
  const hasTree = shots.some((s) => Object.values(s.nodes).some((n) => n.tree));
  const hasGrid = names.some((n) => states(n)[0]?.kind === "matrix");

  // ── sorting ───────────────────────────────────────────────────────────────
  let sorted = false;
  for (const name of names) {
    const all = distinct(states(name).flatMap((s) => (s.kind === "seq" && !s.as ? [s.items] : [])));
    const first = all[0];
    const last = all.at(-1);
    if (!first || !last || first.length < 4 || all.length < 3 || !first.every((v) => typeof v === "number")) continue;
    const order = (a: Item[]) => [...a].sort((x, y) => Number(x) - Number(y));
    // a library sort gets there in one step and is not an algorithm of this code
    if (!rising(last as number[]) || rising(first as number[]) || !same(order(first), last)) continue;
    // exchanges, seen between states that hold the original values
    const whole = all.filter((a) => a.length === first.length && same(order(a), last));
    const swaps: [number, number][] = [];
    let rotated = false; // three or more moved at once: a run being merged
    for (let k = 1; k < whole.length; k++) {
      const changed = whole[k].flatMap((v, i) => (v === whole[k - 1][i] ? [] : [i]));
      if (changed.length === 2) swaps.push([changed[0], changed[1]]);
      if (changed.length > 2) rotated = true;
    }
    const adjacent = swaps.length > 0 && swaps.every(([a, b]) => b === a + 1);
    let kind = "Sorting";
    // an exchange through a temporary breaks the set of values for one state
    // only; merging keeps it broken for longer
    const merging = all.some((a, k) => k > 0 && !same(order(a), last) && !same(order(all[k - 1]), last));
    if (recursive) {
      // partitioning exchanges cells that are apart; if it never does, say less
      if (merging || rotated || !swaps.length) kind = "Merge sort";
      else if (swaps.some(([a, b]) => b > a + 1)) kind = "Quick sort";
    }
    else if (adjacent && swaps.length > 1) {
      // bubble sort moves right within a pass, insertion sort walks left
      const left = swaps.filter(([a], k) => k > 0 && a === swaps[k - 1][0] - 1).length;
      const right = swaps.filter(([a], k) => k > 0 && a > swaps[k - 1][0]).length;
      kind = left > right ? "Insertion sort" : "Bubble sort";
    } else if (swaps.length && swaps.length < first.length) kind = "Selection sort";
    else if (!swaps.length) kind = "Insertion sort"; // shifts, no exchanges
    add({ id: "sorting", name: kind, why: `\`${name}\` starts unsorted and ends sorted by moving its own values`, lines: uses([name]), variables: [name] });
    sorted = true;
  }

  // ── index variables ───────────────────────────────────────────────────────
  const indexed = new Map<string, Set<string>>(); // sequence -> index variables
  for (const m of code.matchAll(INDEX)) {
    if (!indexed.has(m[1])) indexed.set(m[1], new Set());
    indexed.get(m[1])!.add(m[2]);
  }
  const scalars = names.filter((n) => number(states(n)[0]) !== undefined);

  // binary search: a middle that is always halfway between two bounds
  let halving: string[] = [];
  for (const [array, indexes] of indexed) {
    for (const mid of indexes) {
      for (const lo of scalars) {
        for (const hi of scalars) {
          if (halving.length || lo === hi || lo === mid || hi === mid) continue;
          const seen: [number, number, number][] = [];
          let previous: number | undefined;
          let wrong = false;
          for (const { vars } of shots) {
            const [l, h, m] = [number(vars.get(lo)), number(vars.get(hi)), number(vars.get(mid))];
            if (m === undefined) { previous = undefined; continue; }
            if (m !== previous && l !== undefined && h !== undefined) {
              if (Math.abs(m - (l + h) / 2) > 0.5 || h < l) wrong = true;
              else seen.push([l, h, m]);
            }
            previous = m;
          }
          const widths = seen.map(([l, h]) => h - l);
          if (wrong || seen.length < 2 || !falling(widths) || widths[0] === widths.at(-1)) continue;
          halving = [lo, hi, mid];
          add({ id: "binary-search", name: "Binary search", why: `\`${mid}\` is halfway between \`${lo}\` and \`${hi}\`, which close in`, lines: uses([mid]), variables: [array, lo, hi, mid] });
        }
      }
    }
  }

  // two indexes over one unchanged sequence
  for (const [array, indexes] of indexed) {
    const values = distinct(states(array).flatMap((s) => sequence(s) ? [sequence(s)!] : []));
    if (sorted || values.length !== 1 || values[0].length < 3) continue;
    for (const p of indexes) {
      for (const q of indexes) {
        if (p === q || halving.includes(p) || halving.includes(q)) continue;
        const pairs = distinct(shots.flatMap(({ vars }) => {
          const a = number(vars.get(p));
          const b = number(vars.get(q));
          return a === undefined || b === undefined ? [] : [[a, b] as [number, number]];
        }));
        if (pairs.length < 3) continue;
        const ps = pairs.map(([a]) => a);
        const qs = pairs.map(([, b]) => b);
        const moves = (a: number[]) => new Set(a).size;
        const n = values[0].length;
        if (ps[0] === 0 && qs[0] === n - 1 && rising(ps) && falling(qs) && moves(ps) > 1 && moves(qs) > 1) {
          add({ id: "two-pointers", name: "Two pointers", why: `\`${p}\` and \`${q}\` start at both ends of \`${array}\` and move inward`, lines: uses([p, q]), variables: [array, p, q], pointers: { left: p, right: q, window: false } });
        } else if (ps[0] === 0 && qs[0] <= 1 && rising(ps) && rising(qs) && moves(ps) > 1 && moves(qs) > 2 &&
            pairs.every(([a, b]) => a <= b + 1) && Math.max(...pairs.map(([a, b]) => b - a)) >= 2) {
          add({ id: "sliding-window", name: "Sliding window", why: `\`${p}\` and \`${q}\` bound a part of \`${array}\` that only moves forward`, lines: uses([p, q]), variables: [array, p, q], pointers: { left: p, right: q, window: true } });
        }
      }
    }
  }

  // ── tables ────────────────────────────────────────────────────────────────
  // prefix sums: each cell is the one before plus a value of another array
  for (const name of names) {
    const table = sequence(states(name).at(-1));
    if (!table || table.length < 4 || states(name).length < 3 || !table.every((v) => typeof v === "number")) continue;
    for (const source of names) {
      const base = sequence(states(source)[0]);
      if (source === name || !base || base.length < 3 || !base.every((v) => typeof v === "number" && v !== 0)) continue;
      const t = table as number[];
      const a = base as number[];
      const offset = t.length === a.length + 1 ? 1 : t.length === a.length ? 0 : -1;
      if (offset < 0 || !t.every((v, i) => i === 0 || v === t[i - 1] + a[i - offset])) continue;
      add({ id: "prefix-sum", name: "Prefix sum", why: `each cell of \`${name}\` is the one before plus a value of \`${source}\``, lines: uses([name]), variables: [name, source] });
    }
  }

  // dynamic programming: a table filled from its own other cells
  if (!sorted && !found.some((f) => f.id === "prefix-sum")) {
    for (const name of names) {
      const first = states(name)[0];
      if (first.kind !== "seq" && first.kind !== "matrix") continue;
      const update = new RegExp(`\\b${name}\\s*((?:\\[[^\\]]*\\])+)\\s*(\\+=|-=|=(?!=))(.*)`);
      const writers = lines.flatMap((l, i) => {
        const m = l.match(update);
        if (!m) return [];
        const reads = [...m[3].matchAll(new RegExp(`\\b${name}\\s*((?:\\[[^\\]]*\\])+)`, "g"))].map((r) => r[1].replace(/\s/g, ""));
        const target = m[1].replace(/\s/g, "");
        const combines = m[2] !== "=" || /[+\-*]|\b(min|max)\b/.test(m[3].replace(/\[[^\]]*\]/g, ""));
        return reads.some((r) => r !== target) && combines ? [i + 1] : [];
      });
      const runs = shots.filter((s) => writers.includes(s.line)).length;
      if (runs >= 3 && states(name).length >= 3) {
        add({ id: "dp", name: "Dynamic programming", why: `\`${name}\` is filled using its own earlier cells`, lines: writers, variables: [name] });
      }
    }
  }

  // ── containers ────────────────────────────────────────────────────────────
  for (const name of names) {
    const all = states(name);
    const first = all[0];
    if (first.kind === "seq" && first.as) {
      const lists = distinct(all.flatMap((s) => (s.kind === "seq" ? [s.items] : [])));
      const grew = lists.filter((l, i) => i > 0 && l.length > lists[i - 1].length).length;
      const shrank = lists.filter((l, i) => i > 0 && l.length < lists[i - 1].length).length;
      if (first.as === "stack" && grew >= 3 && shrank >= 2 && lists.every((l) => l.every((v) => typeof v === "number"))) {
        const through = [undefined, ...names.map((n) => sequence(states(n)[0])).filter((a) => a?.every((v) => typeof v === "number"))];
        const ordered = through.some((values) => lists.every((l) => {
          const keys = l.map((v) => (values ? Number(values[Number(v)]) : Number(v)));
          return keys.every((k) => !Number.isNaN(k)) && (rising(keys) || falling(keys));
        }));
        if (ordered && lists.some((l) => l.length > 1)) {
          add({ id: "monotonic-stack", name: "Monotonic stack", why: `\`${name}\` stays in order: larger or smaller values are popped before a push`, lines: uses([name]), variables: [name] });
        }
      }
      if (first.as === "heap") {
        const sizes = lists.map((l) => l.length);
        const top = Math.max(...sizes);
        const pops = sizes.flatMap((s, i) => (i > 0 && s < sizes[i - 1] ? [sizes[i - 1]] : []));
        if (top >= 3 && pops.length >= 2 && pops.every((from) => from === top)) {
          add({ id: "top-k", name: "Top-K with a heap", why: `\`${name}\` is cut back to ${top - 1} items after each push`, lines: uses([name]), variables: [name] });
        }
      }
      if (first.as === "queue" && grew >= 2 && shrank >= 2 && (hasGrid || hasTree || names.some((n) => /^(g|graph|adj\w*)$/i.test(n)))) {
        add({ id: "bfs", name: "Breadth-first search", why: `\`${name}\` hands out positions in the order they were found`, lines: uses([name]), variables: [name] });
      }
    }
    if (first.kind === "map" || first.kind === "set") {
      const sizes: number[] = [];
      let counted = 0;
      let counting = first.kind === "map";
      let before = new Map<Item, Item>();
      for (const s of all) {
        if (s.kind !== "map" && s.kind !== "set") continue;
        const now = new Map<Item, Item>(s.kind === "map" ? s.pairs.map((p) => [p.key, p.value]) : s.items.map((x) => [x, x]));
        sizes.push(now.size);
        for (const [key, value] of now) {
          const old = before.get(key);
          if (old === value) continue;
          if (old === undefined) { if (value !== 1 && value !== 0) counting = false; }
          else if (Math.abs(Number(value) - Number(old)) === 1) counted++;
          else counting = false;
        }
        before = now;
      }
      const asked = linesWith(new RegExp(`\\b${name}\\s*\\.\\s*(count|find|contains)\\s*\\(`));
      // a loop written on one line is one step, so counting by one is never
      // seen; then the line that does it is the evidence, once it has run
      const bumps = first.kind === "map"
        ? linesWith(new RegExp(`(\\+\\+|--)\\s*${name}\\s*\\[|\\b${name}\\s*\\[(?:[^\\[\\]]|\\[[^\\]]*\\])*\\]\\s*(\\+\\+|--|[+-]=\\s*1\\b)`))
        : [];
      const reached = all.some((s) => s.kind === "map" && s.pairs.reduce((sum, p) => sum + Number(p.value), 0) >= 3);
      const bumped = shots.some((s) => bumps.includes(s.line));
      if (reached && (bumped || (counting && counted >= 1 && sizes.length >= 3))) {
        add({ id: "frequency", name: "Frequency counting", why: `\`${name}\` counts how often each key appears`, lines: uses([name]), variables: [name] });
      } else if (asked.length && rising(sizes) && (sizes.at(-1) ?? 0) >= 1) {
        add({ id: "hash-lookup", name: first.kind === "set" ? "Hash set lookup" : "Hash map lookup", why: `\`${name}\` remembers what was seen and is asked before going on`, lines: asked, variables: [name] });
      }
    }
  }

  // ── recursion ─────────────────────────────────────────────────────────────
  if (recursive && (hasGrid || hasTree) && !found.some((f) => f.id === "sorting")) {
    add({ id: "dfs", name: "Depth-first search", why: `the function calls itself across a ${hasTree ? "tree" : "grid"}`, lines: [], variables: [] });
  }
  if (recursive && !sorted) {
    for (const name of names) {
      // a list an outer call owns, grown and cut back again while recursing
      const sizes = distinct(shots.flatMap(({ vars }) => {
        const s = vars.get(name);
        return s?.kind === "seq" && !s.as ? [s.items.length] : s?.kind === "text" ? [s.value.length] : [];
      }));
      const ups = sizes.filter((s, i) => i > 0 && s === sizes[i - 1] + 1).length;
      const downs = sizes.filter((s, i) => i > 0 && s === sizes[i - 1] - 1).length;
      if (ups >= 3 && downs >= 3 && linesWith(new RegExp(`\\b${name}\\s*\\.\\s*(pop_back)\\s*\\(`)).length) {
        add({ id: "backtracking", name: "Backtracking", why: `\`${name}\` is extended, explored, then undone`, lines: uses([name]), variables: [name] });
      }
    }
  }

  // ── linked structures ─────────────────────────────────────────────────────
  const edges = (nodes: Record<string, TraceNode>) =>
    Object.entries(nodes).flatMap(([id, n]) => (n.tree ? [] : n.links.filter(([f]) => f === "next").map(([, to]) => `${id}>${to}`)));
  const withNodes = shots.filter((s) => Object.keys(s.nodes).length);
  if (withNodes.length) {
    // the list at its longest, against the list at the end
    const before = withNodes.map((s) => edges(s.nodes)).reduce((a, b) => (b.length > a.length ? b : a), []);
    const after = edges(withNodes.at(-1)!.nodes);
    const reversed = before.map((e) => e.split(">").reverse().join(">"));
    if (hasNodes && after.length >= 2 && reversed.every((e) => after.includes(e)) && after.length === before.length) {
      add({ id: "list-reversal", name: "Linked list reversal", why: "every `next` link ends up pointing the other way", lines: linesWith(/(->|\.)\s*next\s*=[^=]/), variables: [] });
    }
  }

  // union find: starts as 0..n-1, becomes a forest
  for (const name of names) {
    const all = states(name).flatMap((s) => (s.kind === "seq" && !s.as ? [s.items] : []));
    const start = all.findIndex((a) => a.length >= 3 && a.every((v, i) => v === i));
    if (start < 0) continue;
    const chases = linesWith(new RegExp(`\\b${name}\\s*\\[\\s*${name}\\s*\\[|\\b(\\w+)\\s*=\\s*${name}\\s*\\[\\s*\\1\\s*\\]|\\b${name}\\s*\\[\\s*(\\w+)\\s*\\]\\s*!=\\s*\\2\\b`));
    const joined = all.slice(start + 1).some((a) => new Set(a).size < a.length && a.every((v) => typeof v === "number" && v >= 0 && v < a.length));
    if (chases.length && joined) {
      add({ id: "union-find", name: "Union find", why: `\`${name}\` starts as every item on its own, then items are joined under parents`, lines: chases, variables: [name] });
    }
  }

  return found;
}
