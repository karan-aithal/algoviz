// Names the algorithm from what the run did, not from what things are called.
// A wrong label is worse than none, so every rule wants to see the behaviour
// more than once. `line` of a snapshot is the line about to run.
import type { TraceNode } from "./types";
import { areBrackets, handMade, morePatterns, passKind, sortKind, spelledOut, type Run } from "./patterns";
import type { Shape } from "./project";
import { techniques } from "./techniques";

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

export type Item = number | string | boolean;

const INDEX = /([A-Za-z_]\w*)\s*\[\s*(?:\+\+|--)?\s*([A-Za-z_]\w*)\s*(?:\+\+|--)?\s*\]/g;

export const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
/** Values in order, with repeats in a row removed. */
export const distinct = <T>(all: T[]) => all.filter((v, i) => i === 0 || !same(v, all[i - 1]));
export const rising = (a: number[]) => a.every((v, i) => i === 0 || v >= a[i - 1]);
export const falling = (a: number[]) => a.every((v, i) => i === 0 || v <= a[i - 1]);

export function sequence(s: Shape | undefined): Item[] | undefined {
  if (s?.kind === "seq") return s.items;
  // a std::string reaches us as one scalar
  return s?.kind === "scalar" && typeof s.value === "string" && s.value.length > 1 ? [...s.value] : undefined;
}
export const number = (s: Shape | undefined) => (s?.kind === "scalar" && typeof s.value === "number" ? s.value : undefined);

export const numbers = (s: Shape | undefined) =>
  s?.kind === "seq" && !s.as && s.items.length >= 3 && s.items.every((v) => typeof v === "number") ? (s.items as number[]) : undefined;

/**
 * A list of words or objects as numbers that keep its order, so the sorting
 * rules can read it: the place of each word, or the field it ends up sorted by.
 */
function ordinals(all: Item[][]): Item[][] {
  const last = all.at(-1);
  if (!last || last.length < 4 || !last.every((v) => typeof v === "string")) return all;
  const cells = [...new Set(all.flat().map(String))].sort((a, b) => (a < b ? -1 : 1));
  const fields = String(last[0]).match(/-?\d+(\.\d+)?/g)?.length ?? 0;
  const keys = [(v: string) => cells.indexOf(v), (v: string) => (/^\w+$/.test(v) ? v.length : NaN), ...Array.from({ length: fields }, (_, k) => (v: string) => Number(v.match(/-?\d+(\.\d+)?/g)?.[k] ?? NaN))];
  if (all.every((a) => a.every((v) => String(v).length === 1))) keys.unshift((v) => v.charCodeAt(0));
  const down = keys.map((key) => (v: string) => -key(v)); // from large to small
  const read = [...keys, ...down].map((key) => all.map((a) => a.map((v) => key(String(v))))).find((a) => a.at(-1)!.every((v) => !Number.isNaN(v)) && rising(a.at(-1)!) && !rising(a[0]));
  return read ?? all;
}

/** The numbers of a grid, row after row. */
const gridNumbers = (s: Shape | undefined) =>
  s?.kind === "matrix" && s.rows.flat().every((v) => typeof v === "number") ? (s.rows.flat() as number[]) : undefined;

/** Costs where -1 stands for out of reach, with a large number in its place. */
const orMinusOne = (s: Shape | undefined) => numbers(s)?.map((v) => (v === -1 ? 1e18 : v));

/** Arrays with a cost per node: unreachable at first, then only falling. */
function nodeCosts(shots: Snapshot[], names: string[], read = numbers): string[] {
  return names.filter((name) => {
    const all = distinct(shots.map(({ vars }) => read(vars.get(name))).filter((a) => a !== undefined));
    // where most cells are out of reach; the last such state, because an
    // uninitialised array passes through others first (cell 0 may be unused)
    const far = all.map((a) => { const top = Math.max(...a); return top >= 1000 ? a.filter((v) => v === top).length : 0; });
    const most = Math.max(0, ...far);
    const start = most >= Math.max(2, (all[0]?.length ?? 0) - 2) ? far.lastIndexOf(most) : -1;
    const run = all.slice(start);
    return start >= 0 && run.length >= 3 && run.every((a, i) => i === 0 || (a.length === run[0].length && a.every((v, j) => v <= run[i - 1][j])));
  });
}

const LOOP = /\bdo\b.*;|\b(?:for|while)\s*\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\)\s*\{?\s*[^\s{;]/;
/** How often the run was at one of these lines. A whole loop on one line is one
 *  stop, however often it goes round, so it counts for three. */
export const stops = (lines: string[], shots: Snapshot[], at: number[]) => {
  const worth = new Map(at.map((l) => [l, LOOP.test(lines[l - 1] ?? "") ? 3 : 1]));
  return shots.reduce((sum, s) => sum + (worth.get(s.line) ?? 0), 0);
};

/** `wanted` appears in `all`, in order, maybe with others in between. */
export const follows = (all: unknown[], wanted: unknown[]) => {
  let k = 0;
  for (const v of all) if (k < wanted.length && same(v, wanted[k])) k++;
  return k === wanted.length;
};

const escape = (names: string[]) => names.map((n) => n.replace(/\$/g, "\\$")).join("|");

/**
 * Nodes settled one at a time, cheapest first: Dijkstra (`path`) or Prim. The
 * run shows the order; the two differ only in what a new cost is made of.
 * `path` is undefined when that cannot be told.
 */
function cheapestFirst(code: string, shots: Snapshot[], names: string[], costs: string[], grids: string[], unset: string[]): { path: boolean | undefined; cost?: string; by?: string; lines: number[] } | null {
  // nodes marked one at a time, by flag or by joining a set
  const marked = (s: Shape | undefined): number[] | undefined => {
    if (s?.kind === "set" || s?.kind === "map") {
      const keys = s.kind === "set" ? s.items : s.pairs.map((p) => p.key);
      return keys.every((v) => typeof v === "number") ? (keys as number[]) : undefined;
    }
    const flags = numbers(s);
    return flags?.every((v) => v === 0 || v === 1) ? flags.flatMap((v, i) => (v ? [i] : [])) : undefined;
  };
  const marks = names.filter((n) => shots.some(({ vars }) => marked(vars.get(n))?.length === 0));
  const heaps = names.filter((n) => shots.some(({ vars }) => { const s = vars.get(n); return (s?.kind === "seq" && s.as === "heap") || s?.kind === "set"; }));

  /** Nodes in the order `mark` took them, with the snapshot of each. */
  const taken = (mark: string) => {
    let before: number[] = [];
    return shots.flatMap((shot) => {
      const now = marked(shot.vars.get(mark));
      if (!now) return [];
      const fresh = now.filter((v) => !before.includes(v));
      const open = before;
      before = now;
      return fresh.length === 1 ? [{ node: fresh[0], shot, open }] : [];
    });
  };
  /** What left the heap, as the numbers in it, with the snapshot of each. */
  const popped = (heap: string) => {
    let before: Item[] = [];
    return shots.flatMap((shot) => {
      const s = shot.vars.get(heap);
      if (s?.kind !== "seq" && s?.kind !== "set") return [];
      const gone = before.length > s.items.length ? before.filter((v) => !s.items.includes(v)) : [];
      // a set gives out its first item; another one that goes is only replaced
      if (s.kind === "set" && gone[0] !== before[0]) gone.length = 0;
      before = s.items;
      return gone.length ? [{ shot, parts: (String(gone[0]).match(/-?\d+/g) ?? []).map(Number) }] : [];
    });
  };

  // `for (auto it : g[it.second])`: the inner `it` is another variable
  let own = code.replace(/\/\/.*/g, "");
  for (const m of [...own.matchAll(/\bfor\s*\([^;:()]*\b(\w+)\s*:(?!:)[^;{}]*?\)\s*(?=[{\w])/g)].reverse()) {
    const from = m.index + m[0].length;
    let end = from;
    for (let depth = 0; end < own.length; end++) {
      if (own[end] === "{") depth++;
      if (own[end] === "}") depth--;
      if (depth === 0 && "};".includes(own[end])) break;
    }
    own = own.slice(0, from) + own.slice(from, end).replace(new RegExp(`\\b${m[1]}\\b`, "g"), `${m[1]}_each`) + own.slice(end);
  }
  const isIndex = (name: string) => new RegExp(`\\[\\s*${name}\\s*\\]`).test(own);
  // every `name = value` and `name += value`, without indexes
  const flat = own
    .replace(/(?:\bauto\s*&*\s*\[([^\]]+)\]|\btie\s*\(([^)]+)\))\s*=([^;]*);/g, (_, a, b, value) => (a ?? b).split(",").map((n: string) => `${n} =${value};`).join(" "))
    .replace(/(\w\s+\w+)\s*\{([^{};]*)\}\s*;/g, "$1 = $2;")
    .replace(/\[[^[\]]*\]/g, "").replace(/\[[^[\]]*\]/g, "");
  /** Text up to the comma or bracket that ends it, and what follows a comma. */
  const parts = (text: string): string[] => {
    const out = [""];
    let depth = 0;
    for (const ch of text) {
      if ("({".includes(ch)) depth++;
      if (")}".includes(ch) && --depth < 0) break;
      if (ch === "," && depth === 0) out.push("");
      else out[out.length - 1] += ch;
    }
    return out;
  };
  const sets = [...flat.matchAll(/\b(\w+)\s*(\+?)=(?!=)(?=([^;]*);)/g)].map(([, to, plus, value]) => ({ to, plus, value: parts(value)[0] }));
  // a parameter gets what each call passes
  for (const [, fn, params] of flat.matchAll(/\b\w+[\s&*]+(\w+)\s*\(([^(){};]*)\)\s*(?:const\s*)?\{/g)) {
    const to = params.split(",").map((q) => q.match(/(\w+)\s*$/)?.[1]);
    for (const m of flat.matchAll(new RegExp(`\\b${fn}\\s*\\((?=([^;]*);)`, "g"))) {
      const passed = parts(m[1]);
      if (passed.length === to.length && !/\{/.test(m[1])) to.forEach((name, i) => { if (name && name !== passed[i].trim()) sets.push({ to: name, plus: "", value: passed[i] }); });
    }
  }
  /** Names that hold a copy of what `start` matches. Node numbers are left out: they are used as an index. */
  const copies = (start: string): string[] => {
    const all: string[] = [];
    for (let grew = true; grew;) {
      const copy = new RegExp(`^[-*(\\s]*(?:${[start, ...all.map((n) => `${n}\\b`)].join("|")})`);
      const more = sets.filter(({ to, plus, value }) => !plus && !all.includes(to) && copy.test(value) && !/[+]/.test(value) && !isIndex(to));
      more.forEach(({ to }) => { if (!all.includes(to)) all.push(to); });
      grew = more.length > 0;
    }
    return all;
  };
  /** Is a new cost built from the cost so far? undefined = cannot tell. */
  const isPath = (heap: string | undefined, cost: string | undefined): boolean | undefined => {
    const out = copies(`\\w+\\s*\\.\\s*(?:top|begin)\\b`);
    const soFar = [...out, ...(cost ? [cost, ...copies(`${cost}\\b`)] : [])];
    if (!soFar.length) return undefined;
    // what goes into the costs or the heap, also as `relax(cost[v], cost[u] + w)`
    const into = [
      ...sets.filter(({ to }) => to === cost).map(({ value }) => value),
      ...(cost ? [...flat.matchAll(new RegExp(`\\b\\w+\\s*\\(\\s*${cost}\\s*,(?=([^;]*))`, "g"))].flatMap((m) => parts(m[1])) : []),
      ...(heap ? [...flat.matchAll(new RegExp(`\\b${heap}\\s*\\.\\s*(?:push|emplace|insert)\\s*\\((?=([^;]*);)`, "g"))].flatMap((m) => parts(m[1])) : []),
    ];
    // and what goes into those, through any number of temporaries
    const seen = new Set<string>();
    const any = `\\b(?:${escape(soFar)})(?:(?:\\.|->)\\w+)*`;
    for (let i = 0; i < into.length; i++) {
      if (new RegExp(`${any}\\s*\\+(?!\\+)|\\+\\s*${any}\\b`).test(into[i])) return true;
      for (const [n] of into[i].matchAll(/\b[A-Za-z_]\w*\b/g)) {
        if (seen.has(n) || n === cost || isIndex(n)) continue;
        seen.add(n);
        const from = sets.filter(({ to }) => to === n);
        if (soFar.includes(n) && from.some(({ plus }) => plus)) return true;
        into.push(...from.map(({ value }) => value));
      }
    }
    // the cost so far goes in some other way, such as max(): neither of the two
    if (into.some((e) => new RegExp(`\\bmax\\s*\\([^;]*${any}`).test(e) || (out.length && new RegExp(`\\b(?:${escape(out)})\\b`).test(e)))) return undefined;
    if (!into.length) return undefined;
    // each cost of Prim is the weight of one edge: how far apart two points are,
    // or a number the graph has
    if (into.some((e) => /\b(abs|fabs|hypot|sqrt)\s*\(/.test(e))) return false;
    const last = cost && shots.findLast(({ vars }) => vars.has(cost))?.vars.get(cost);
    const graph = new Set(shots.flatMap(({ vars }) => [...vars]).filter(([n, v]) => n !== cost && n !== heap && ["seq", "matrix", "map"].includes(v.kind))
      .flatMap(([, v]) => JSON.stringify(v).match(/\d+/g) ?? []).map(Number));
    return graph.size && (numbers(last || undefined) ?? gridNumbers(last || undefined))?.some((v) => v > 0 && v < 1e9 && !graph.has(v)) ? undefined : false;
  };
  const answer = (heap: string | undefined, cost: string | undefined, mark: string | undefined) => {
    const path = isPath(heap, cost);
    const by = heap ?? cost;
    const used = new RegExp(`\\b(${escape([heap, cost, mark].filter((n) => n !== undefined))})\\b\\s*(\\[[^\\]]*\\]\\s*=[^=]|\\.\\s*(push|emplace|pop|insert)\\b)`);
    return { path, cost, by, lines: code.split("\n").flatMap((l, i) => (used.test(l) ? [i + 1] : [])).slice(0, 8) };
  };

  for (const heap of heaps) {
    const out = popped(heap);
    if (out.length < 3 || out.some(({ parts }) => parts.length < 2)) continue;
    // every marked node had just left the heap
    const mark = marks.find((m) => {
      const order = taken(m).filter(({ shot }) => shots.indexOf(shot) >= shots.indexOf(out[0].shot));
      return order.length >= 3 && order.every(({ node, shot }) =>
        out.findLast((o) => shots.indexOf(o.shot) <= shots.indexOf(shot))?.parts.includes(node));
    });
    // or the heap holds each node with its cost
    const cost = [...costs, ...unset].find((c) => out.filter(({ parts, shot }) => {
      const now = numbers(shot.vars.get(c));
      return now && parts.some((p, i) => parts.some((q, j) => i !== j && now[q] === Math.abs(p)));
    }).length >= 3);
    // on a grid: the item has the cost, and the row and column (or cell number) it is for
    const grid = cost ? undefined : grids.find((c) => out.filter(({ parts, shot }) => {
      const now = shot.vars.get(c);
      if (now?.kind !== "matrix") return false;
      return parts.some((p, i) => {
        const at = parts.filter((_, j) => j !== i);
        const value = at.length > 1 ? now.rows[at[0]]?.[at[1]] : now.rows.flat()[at[0]];
        return value === Math.abs(p);
      });
    }).length >= Math.max(3, out.length / 2));
    const result = mark || cost || grid ? answer(heap, cost ?? grid, mark) : null;
    if (result) return result;
  }
  // no heap: each marked node was the cheapest one left
  for (const cost of costs) {
    const mark = marks.find((m) => {
      const order = taken(m);
      const ever = new Set(order.map(({ node }) => node)); // cell 0 may be unused
      return order.length >= 3 && order.every(({ node, shot, open }) => {
        const now = numbers(shot.vars.get(cost));
        return now && now[node] === Math.min(...now.filter((_, i) => ever.has(i) && !open.includes(i)));
      });
    });
    const result = mark ? answer(undefined, cost, mark) : null;
    if (result) return result;
  }
  return null;
}

const HELPERS = new Set(["frequency", "hash-lookup", "running-best"]);
/** Nothing found, or only what serves some larger technique. */
export const onlyHelpers = (found: readonly Finding[]) => found.every((f) => HELPERS.has(f.id));

const KINDS: Partial<Record<Shape["kind"], string>> = { seq: "array", matrix: "grid or adjacency list", map: "map", set: "set" };

/** The data structures a run used, for when no rule names the algorithm. */
export function structures(shots: Snapshot[]): string[] {
  const used = new Set<string>();
  for (const { vars, nodes, fns } of shots) {
    for (const [name, s] of vars) {
      const kind = s.kind === "seq" ? (s.as ?? KINDS.seq) : KINDS[s.kind];
      if (kind) used.add(`${kind} ${name}`);
    }
    for (const n of Object.values(nodes)) used.add(n.tree ? "tree" : "linked nodes");
    if (new Set(fns).size < fns.length) used.add("recursion");
  }
  return [...used];
}

/** `output`: the lines the program printed. */
export function recognize(code: string, seen: Snapshot[], output: string[] = []): Finding[] {
  const shots = handMade(code, seen);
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
  const hasGrid = names.some((n) => (states(n).find((s) => s.kind !== "seq" || s.items.length) ?? states(n)[0])?.kind === "matrix");

  // does each recursive call make at most one more? then only one side is searched
  const oneSided = () => {
    const calls: number[] = [];
    let most = 0;
    shots.forEach(({ fns }, k) => {
      const before = shots[k - 1]?.fns.length ?? 0;
      for (let d = before; d < fns.length; d++) {
        calls[d] = 0;
        if (d > 0 && fns[d] === fns[d - 1]) most = Math.max(most, ++calls[d - 1]);
      }
    });
    return most === 1;
  };
  // ── sorting ───────────────────────────────────────────────────────────────
  let sorted = false;
  /** Functions that called themselves. */
  const own = [...new Set(shots.flatMap(({ fns }) => fns.filter((f, i) => fns.indexOf(f) !== i)))].map((f) => f.replace(/\(.*/, "").split("::").at(-1)!);
  // values go to one list or another by how they compare with a pivot, and each list is sorted alike
  const split = [...new Set([...code.matchAll(new RegExp(`\\b(?:${own.join("|") || "$^"})\\s*\\(\\s*(\\w+)\\s*\\)`, "g"))].map((m) => m[1]))].filter((n) => new RegExp(`\\b${n}\\s*\\.\\s*(push_back|emplace_back)\\b|\\bback_inserter\\s*\\(\\s*${n}\\s*\\)`).test(code));
  // by the library: `copy_if(..., back_inserter(small), [p](int x) { return x < p; })`
  const parted = split.length >= 2 && split.some((n) => new RegExp(`\\bcopy_if\\s*\\([^;]*back_inserter\\s*\\(\\s*${n}\\s*\\)[^;]*\\breturn\\b[^;]*[<>]`).test(code) || new RegExp(`([\\w[\\]]+)\\s*[<>]=?\\s*\\w+\\s*\\)\\s*\\{?\\s*${n}\\s*\\.\\s*(push_back|emplace_back)\\s*\\(\\s*\\1\\s*\\)`).test(code));
  if (parted) {
    add({ id: "sorting", name: "Quick sort", why: `values smaller and larger than a pivot go to ${split.map((n) => `\`${n}\``).join(" and ")}, and each is sorted the same way`, lines: linesWith(new RegExp(`\\b(${split.join("|")})\\s*(\\.\\s*(push_back|emplace_back)\\b|\\)\\s*,)`)), variables: split });
    sorted = true;
  }
  for (const name of parted ? [] : names) {
    // the letters of a string are sorted like any other values
    let every = ordinals(distinct(states(name).flatMap((s) => (s.kind === "seq" && !s.as ? [s.items] : s.kind === "scalar" && sequence(s) ? [sequence(s)!] : []))));
    // from large to small is an order as well
    const full = every.filter((a) => a.length === every.at(-1)!.length && a.every((v) => typeof v === "number")) as number[][];
    if (full.length > 1 && falling(full.at(-1)!) && !falling(full[0]) && !rising(full.at(-1)!)) every = full.map((a) => a.map((v) => -v));
    const last = every.at(-1);
    if (!last || last.length < 4 || !last.every((v) => typeof v === "number")) continue;
    const order = (a: Item[]) => [...a].sort((x, y) => Number(x) - Number(y));
    // input read with `cin` or `push_back` arrives one by one: start when all is there
    const all = every.slice(every.findIndex((a) => a.length === last.length && same(order(a), order(last))));
    const first = all[0];
    if (new Set(first).size < 3) continue; // two values: a partition
    // sorted copy of another array, by counting
    if (rising(last as number[]) && rising(first as number[])) {
      const source = names.find((n) => n !== name && states(n).some((s) => s.kind === "seq" && !s.as && s.items.length === last.length && same(order(s.items), last) && !rising(s.items as number[])));
      const kind = source && sortKind(code, shots, names, last);
      if (kind === "Counting sort") {
        add({ id: "sorting", name: kind, why: `\`${name}\` is \`${source}\` in order, built from how often each value appears`, lines: uses([name]), variables: [name, source!] });
        sorted = true;
      }
    }
    if (!rising(first as number[]) && rising(last as number[]) && all.length < 3 && sortKind(code, shots, names, first) === "Counting sort") {
      add({ id: "sorting", name: "Counting sort", why: `\`${name}\` is put in order from how often each value appears`, lines: uses([name]), variables: [name] });
      sorted = true;
    }
    if (all.length < 3) continue;
    // a library sort gets there in one step and is not an algorithm of this code
    if (!rising(last as number[]) || rising(first as number[]) || !same(order(first), last)) continue;
    // exchanges, seen between states that hold the original values
    const whole = all.filter((a) => a.length === first.length && same(order(a), last));
    const swaps: [number, number][] = [];
    let rotated = false; // three or more moved at once: a run being merged
    let inserted = 0; // of those, one value moved left past the others
    for (let k = 1; k < whole.length; k++) {
      const changed = whole[k].flatMap((v, i) => (v === whole[k - 1][i] ? [] : [i]));
      if (changed.length === 2) swaps.push([changed[0], changed[1]]);
      if (changed.length > 2) {
        rotated = true;
        const [from, to] = [changed[0], changed.at(-1)!];
        if (whole[k][from] === whole[k - 1][to] && changed.slice(1).every((i) => whole[k][i] === whole[k - 1][i - 1])) inserted++;
      }
    }
    const adjacent = swaps.length > 0 && swaps.every(([a, b]) => b === a + 1);
    /** Each exchange puts the next value where it stays, from one end on. */
    const selects = swaps.length > 0 && swaps.length < first.length && [swaps.map(([a]) => a), swaps.map(([, b]) => -b)].some((ends) =>
      ends.every((i, k) => whole[k + 1][Math.abs(i)] === last[Math.abs(i)] && (k === 0 || i > ends[k - 1])));
    let kind = "Sorting";
    // each cell takes the value next to it, to make room; an exchange would first keep the cell's own
    const shift = code.match(new RegExp(`\\b${name}\\s*\\[\\s*(\\w+)\\s*\\]\\s*=\\s*${name}\\s*\\[\\s*\\1\\s*-\\s*1\\s*\\]|\\b${name}\\s*\\[\\s*(\\w+)\\s*\\+\\s*1\\s*\\]\\s*=\\s*${name}\\s*\\[\\s*\\2\\s*\\]`));
    const shifts = !!shift && !new RegExp(`=\\s*${name}\\s*\\[[^\\]]*\\]\\s*;\\s*$`).test(code.slice(0, shift.index));
    // a heap hands its top to the end, then to the cell before it, and so on
    const tops = swaps.filter(([a]) => a === 0).map(([, b]) => b);
    let end = first.length - 1;
    for (const b of tops) if (b === end) end--;
    // an exchange through a temporary breaks the set of values for one state
    // only; merging keeps it broken for longer
    const merging = all.some((a, k) => k > 0 && !same(order(a), last) && !same(order(all[k - 1]), last));
    // three values, swapped to both ends in one pass
    const bounds = new Set(first).size === 3 && swaps.length > 0 ? code.match(/\bwhile\s*\(\s*(\w+)\s*<=?\s*(\w+)\s*\)/) : null;
    if (bounds && [bounds[1], bounds[2]].every((n) => number(states(n).at(-1)) !== undefined) && !/\bfor\b[^{]*\{?[^}]*\bfor\b/.test(code)) {
      add({ id: "dutch-flag", name: "Dutch national flag", why: `the three values of \`${name}\` are swapped into place in one pass`, lines: linesWith(new RegExp(`\\bswap\\b|\\b${name}\\s*\\[[^\\]]*\\]\\s*=[^=]`)), variables: [name, bounds[1], bounds[2]] });
      sorted = true;
      continue;
    }
    // values handed out to buckets, each one put in order, and then read back
    const buckets = names.find((n) => states(n).some((s) => s.kind === "matrix" && s.rows.length >= 3 && s.rows.filter((r) => r.length).length >= 2 && same(s.rows.flat(), last)) &&
      states(n).some((s) => s.kind === "matrix" && s.rows.every((r) => r.length === 0)));
    const special = sortKind(code, shots, names, first) ?? passKind(code, whole as number[][]) ?? (buckets ? "Bucket sort" : undefined);
    if (special) kind = special;
    else if (recursive && /\bpartition\s*\(/.test(code)) kind = "Quick sort"; // by the library or by hand
    else if (end <= 1 && first.length >= 5) kind = "Heap sort";
    else if (recursive && !(adjacent && swaps.length > 1 && !merging && oneSided()) && !(selects && !adjacent && oneSided())) {
      // partitioning exchanges cells that are apart; if it never does, say less
      // a loop on one line shows many exchanges at once: then the pivot tells
      const pivot = code.match(new RegExp(`\\b(\\w+)\\s*=\\s*${name}\\s*\\[[^\\]]*\\]\\s*[;,]`))?.[1];
      const around = !!pivot && !merging && new RegExp(`\\bswap\\s*\\(\\s*${name}\\s*\\[`).test(code) && new RegExp(`\\b${name}\\s*\\[[^\\]]*\\]\\s*[<>]=?\\s*${pivot}\\b(?!\\s*\\[)|\\b${pivot}\\s*[<>]=?\\s*${name}\\s*\\[`).test(code);
      if (around) kind = "Quick sort";
      else if (merging || rotated || !swaps.length) kind = "Merge sort";
      else if (swaps.some(([a, b]) => b > a + 1)) kind = "Quick sort";
    }
    else if (inserted || shifts) kind = "Insertion sort";
    else if (adjacent && swaps.length > 1) {
      // bubble sort moves right within a pass, insertion sort walks left
      const left = swaps.filter(([a], k) => k > 0 && a === swaps[k - 1][0] - 1).length;
      const right = swaps.filter(([a], k) => k > 0 && a > swaps[k - 1][0]).length;
      // in a tie: insertion sort keeps all it has reached in order, but for the value on its way
      let reach = 0;
      const kept = () => swaps.every(([a, b], k) => {
        reach = Math.max(reach, b);
        return rising((whole[k + 1] as number[]).slice(0, reach + 1).filter((_, i) => i !== a));
      });
      // or the code tells: a pass of bubble sort only ever moves on
      const at = code.match(new RegExp(`\\bswap\\s*\\(\\s*${name}\\s*\\[\\s*(\\w+)\\b`))?.[1];
      const onward = !!at && new RegExp(`\\b${at}\\s*(\\+\\+|\\+=)|\\+\\+\\s*${at}\\b`).test(code) && !new RegExp(`\\b${at}\\s*(--|-=)|--\\s*${at}\\b|\\b${at}\\s*=\\s*${at}\\s*-`).test(code);
      kind = left > right || (left === right && !onward && swaps.length === whole.length - 1 && kept()) ? "Insertion sort" : "Bubble sort";
    } else if (swaps.some(([a, b]) => b > a + 1) && names.some((n) => states(n).some((s) => s.kind === "seq" && (s.as === "stack" || s.as === "queue")))) kind = "Quick sort"; // the parts still to do wait on a stack
    else if (selects) kind = "Selection sort";
    // the value itself says where it goes
    else if (swaps.length && (last as number[]).every((v, k) => k === 0 || v === Number(last[k - 1]) + 1) && swaps.every(([a, b], k) => [a, b].some((c) => whole[k + 1][c] === last[c]))) kind = "Cyclic sort";
    else if (!swaps.length) kind = "Insertion sort"; // shifts, no exchanges
    if (kind === "Quick sort" && oneSided()) {
      add({ id: "quickselect", name: "Quickselect", why: `\`${name}\` is split around a pivot and only the side with the answer is searched on`, lines: uses([name]), variables: [name] });
      sorted = true;
      continue;
    }
    add({ id: "sorting", name: kind, why: `\`${name}\` starts unsorted and ends sorted by moving its own values`, lines: uses([name]), variables: [name] });
    sorted = true;
  }

  // each value goes straight to its place in a second list, which is always in order
  for (const name of sorted ? [] : names) {
    const all = distinct(states(name).flatMap((s) => (s.kind === "seq" && !s.as ? [s.items] : [])));
    const last = numbers(states(name).at(-1));
    const at = linesWith(new RegExp(`\\b${name}\\s*\\.\\s*(insert|emplace)\\s*\\(`));
    if (!last || last.length < 4 || !at.length || !all.every((a, k) => rising(a as number[]) && a.length <= last.length && (k === 0 || a.length === all[k - 1].length + 1))) continue;
    const source = names.find((n) => n !== name && states(n).some((s) => { const a = numbers(s); return a && !rising(a) && same([...a].sort((x, y) => x - y), last); }));
    if (source) {
      add({ id: "sorting", name: "Insertion sort", why: `each value of \`${source}\` is put in its place in \`${name}\`, which stays in order`, lines: at, variables: [name, source] });
      sorted = true;
    }
  }
  // each half comes back sorted, as a new list, and the two are merged
  const merges = code.match(/\b(\w+)\s*\[\s*\w+(?:\+\+)?\s*\]\s*[<>]=?\s*(\w+)\s*\[\s*\w+(?:\+\+)?\s*\]/) ?? code.match(/\bmerge\s*\(\s*(\w+)\s*\.\s*c?begin\s*\(\s*\)[^;]*?,\s*(?!\1\b)(\w+)\s*\.\s*c?begin\s*\(/) ?? code.match(/\b(\w+)\s*\.\s*front\s*\(\s*\)\s*[<>]=?\s*(\w+)\s*\.\s*front\s*\(\s*\)/);
  if (!sorted && recursive && merges) {
    const [, a, b] = merges;
    const calls = [a, b].map((n) => linesWith(new RegExp(`\\b${n}\\s*=\\s*(?:${own.join("|")})\\s*\\(`)));
    const done = names.some((n) => states(n).some((s) => s.kind === "seq" && s.items.length >= 4 && s.items.every((v) => typeof v === "number") && rising(s.items as number[])));
    if (a !== b && calls.every((at) => at.length) && done) {
      add({ id: "sorting", name: "Merge sort", why: `\`${a}\` and \`${b}\` are the two halves, each sorted by the same function, and are merged`, lines: [...calls.flat(), ...linesWith(new RegExp(`\\b${a}\\s*[[.].*[<>]=?.*\\b${b}\\s*[[.]`))], variables: [a, b] });
      sorted = true;
    }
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
          if (new RegExp(`\\bfor\\s*\\([^;:]*\\b${mid}\\s*=[^;/>]*;`).test(code)) continue; // a loop counter, not a middle
          const seen: [number, number, number][] = [];
          let wrong = false;
          for (let k = 1; k < shots.length && !wrong; k++) {
            if (!new RegExp(`\\b${mid}\\s*=[^=]`).test(lines[shots[k - 1].line - 1] ?? "")) continue;
            const [l, h, m] = [lo, hi, mid].map((n) => number(shots[k].vars.get(n)));
            if (l === undefined || h === undefined || m === undefined) continue;
            if (Math.abs(m - (l + h) / 2) > 0.5 || h < l) wrong = true;
            else seen.push([l, h, m]);
          }
          const widths = seen.map(([l, h]) => h - l);
          // a second search starts from the full width again
          if (wrong || seen.length < 2 || !widths.every((w, k) => k === 0 || w <= widths[k - 1] || w === widths[0]) || widths.every((w) => w === widths[0])) continue;
          halving = [lo, hi, mid];
          add({ id: "binary-search", name: "Binary search", why: `\`${mid}\` is halfway between \`${lo}\` and \`${hi}\`, which close in`, lines: uses([mid]), variables: [array, lo, hi, mid] });
        }
      }
    }
  }

  // one pointer moves twice as fast as the other
  const fast = code.match(/\b(\w+)\s*=\s*(?:\1\s*->\s*(\w+)\s*->\s*\2|(\w+)\s*\[\s*\3\s*\[\s*\1\s*\]\s*\])\s*;/);
  if (fast) {
    const step = fast[2] ? `\\b(?!${fast[1]}\\b)(\\w+)\\s*=\\s*\\1\\s*->\\s*${fast[2]}\\s*;` : `\\b(?!${fast[1]}\\b)(\\w+)\\s*=\\s*${fast[3]}\\s*\\[\\s*\\1\\s*\\]\\s*;`;
    const slow = code.match(new RegExp(step));
    const at = [...linesWith(new RegExp(`\\b${fast[1]}\\s*=\\s*${fast[2] ? `${fast[1]}\\s*->` : `${fast[3]}\\s*\\[\\s*${fast[3]}`}`)), ...(slow ? linesWith(new RegExp(step)) : [])];
    if (slow && stops(lines, shots, at) >= 3) {
      add({ id: "fast-slow", name: "Fast and slow pointers", why: `\`${fast[1]}\` moves two steps for each step of \`${slow[1]}\``, lines: at, variables: [slow[1], fast[1]] });
    }
  }

  // the same with a function that gives the next place: `fast = next(next(fast))`
  const twice = code.match(/\b(\w+)\s*=\s*(\w+)\s*\(\s*\2\s*\(\s*\1\s*\)\s*\)/);
  const once = twice && code.match(new RegExp(`\\b(?!${twice[1]}\\b)(\\w+)\\s*=\\s*${twice[2]}\\s*\\(\\s*\\1\\s*\\)`));
  if (once) {
    const at = linesWith(new RegExp(`\\b(${twice[1]}|${once[1]})\\s*=\\s*${twice[2]}\\s*\\(\\s*(${twice[2]}|${once[1]})\\b`));
    if (shots.filter((s) => at.includes(s.line)).length >= 3) {
      add({ id: "fast-slow", name: "Fast and slow pointers", why: `\`${twice[1]}\` moves two steps for each step of \`${once[1]}\``, lines: at, variables: [once[1], twice[1]] });
    }
  }

  // one pointer gets a head start in the list, then both go on at the same pace
  for (const m of code.matchAll(/\b(\w+)\s*=\s*\1\s*->\s*(\w+)\s*[;,]\s*(\w+)\s*=\s*(?:\3\s*->\s*\2|&\s*\(\s*\*\s*\3\s*\)\s*->\s*\2)\s*;/g)) {
    const alone = (v: string) => [...code.slice(0, m.index).matchAll(new RegExp(`\\b${v}\\s*=\\s*${v}\\s*->\\s*${m[2]}\\b`, "g"))].length;
    const [ahead, behind] = alone(m[1]) ? [m[1], m[3]] : [m[3], m[1]];
    const at = linesWith(new RegExp(`\\b(${ahead}|${behind})\\s*=\\s*\\1\\s*->\\s*${m[2]}\\b`));
    const same = new RegExp(`\\b${ahead}\\s*=\\s*${behind}\\s*[;,=]|\\b${behind}\\s*=\\s*${ahead}\\s*[;,=]`).test(code) ||
      // a pointer to the link before it, which starts at the head
      (new RegExp(`&\\s*\\(\\s*\\*\\s*${behind}\\s*\\)\\s*->`).test(code) && new RegExp(`\\b${behind}\\s*=\\s*&\\s*\\w+\\s*[;,]`).test(code)) ||
      new Set([ahead, behind].map((v) => code.match(new RegExp(`\\b${v}\\s*=\\s*(&?\\s*\\w+)\\s*[;,]`))?.[1])).size === 1;
    if (ahead !== behind && alone(ahead) && !alone(behind) && same && stops(lines, shots, at) >= 3) {
      add({ id: "fast-slow", name: "Two pointers a fixed distance apart", why: `\`${ahead}\` starts some nodes ahead of \`${behind}\`, then both move one step at a time`, lines: at, variables: [behind, ahead] });
    }
  }

  // two indexes, in every state they were in together
  const together = (p: string, q: string) => distinct(shots.flatMap(({ vars }) => {
    const a = number(vars.get(p));
    const b = number(vars.get(q));
    return a === undefined || b === undefined ? [] : [[a, b] as [number, number]];
  }));
  const moves = (a: number[]) => new Set(a).size;
  /** Cut where the first index goes back: a second call starts over. */
  const laps = (pairs: [number, number][]) => pairs.reduce<[number, number][][]>((all, pair) => {
    if (all.length && pair[0] >= all.at(-1)!.at(-1)![0]) all.at(-1)!.push(pair);
    else all.push([pair]);
    return all;
  }, []);
  for (const [array, indexes] of indexed) {
    const every = distinct(states(array).flatMap((s) => sequence(s) ? [sequence(s)!] : []));
    if (sorted || !every.length || every.at(-1)!.length < 3) continue;
    /** The array while both indexes were live: filling it before does not count. */
    const during = (p: string, q: string) => distinct(shots.flatMap(({ vars }) =>
      number(vars.get(p)) !== undefined && number(vars.get(q)) !== undefined && sequence(vars.get(array)) ? [sequence(vars.get(array))!] : []));
    // the left edge of a window may show only in its length: `end - start + 1`
    const edges = scalars.filter((p) => !indexes.has(p) && [...indexes].some((q) => new RegExp(`\\b${q}\\s*-\\s*${p}\\s*\\+\\s*1\\b`).test(code)));
    for (const p of [...indexes, ...edges]) {
      for (const q of indexes) {
        if (p === q || [p, q].some((v) => halving.includes(v) || found.some((f) => f.id === "fast-slow" && f.variables.includes(v)))) continue;
        const pairs = together(p, q);
        const values = during(p, q);
        if (pairs.length < 3 || !values.length) continue;
        const n = values.at(-1)!.length;
        const ps = pairs.map(([a]) => a);
        const qs = pairs.map(([, b]) => b);

        // inward: `p` up and `q` down until they meet, maybe more than once
        const runs: [number, number][][] = [];
        for (const pair of pairs) {
          const last = runs.at(-1)?.at(-1);
          if (last && pair[0] >= last[0] && pair[1] <= last[1]) runs.at(-1)!.push(pair);
          else runs.push([pair]);
        }
        const compared = new RegExp(`\\b${p}\\s*(<=?|!=)\\s*${q}\\b|\\b${q}\\s*(>=?|!=)\\s*${p}\\b`).test(code) ||
          // the cells at both ends against each other, in a loop that counts something else
          new RegExp(`\\b${array}\\s*\\[\\s*${p}\\s*\\][^;&|]*[<>]=?[^;&|]*\\b${array}\\s*\\[\\s*${q}\\s*\\]`).test(code);
        const lowered = new RegExp(`\\b${q}\\s*(--|-=)|--\\s*${q}\\b|\\b${q}\\s*=\\s*${q}\\s*-|\\b${q}\\s*-\\s*1\\s*\\)`).test(code);
        const inward = compared && lowered && runs.some((run) => {
          const [a0, b0] = run[0];
          const [a, b] = run.at(-1)!;
          const single = run.filter((v, i) => i > 0 && Math.abs(v[0] - run[i - 1][0]) <= 1 && Math.abs(v[1] - run[i - 1][1]) <= 1).length;
          // a bound that jumps is a search, not a walk
          if (a0 >= b0 || run.length < 3 || single < 0.7 * (run.length - 1)) return false;
          return (a > a0 && b < b0) || (a0 === 0 && b0 === n - 1 && Math.abs(a - b) <= 1);
        });
        if (inward) {
          add({ id: "two-pointers", name: "Two pointers", why: `\`${p}\` and \`${q}\` start at both ends of a part of \`${array}\` and move inward`, lines: uses([p, q]), variables: [array, p, q], pointers: { left: p, right: q, window: false } });
        } else if (values.length === 1 && ps[0] === 0 && qs[0] <= 1 && laps(pairs).every((lap) => lap[0][0] === 0 && lap[0][1] <= 1 && rising(lap.map(([a]) => a)) && rising(lap.map(([, b]) => b))) && moves(ps) > 1 && moves(qs) > 2 &&
            // runs one after another: the right end starts over at the left one
            !new RegExp(`\\b${q}\\s*=\\s*${p}\\s*[;,]`).test(code) &&
            // not just the place of the best value so far
            new RegExp(`\\b${p}\\s*\\+\\+|\\+\\+\\s*${p}\\b|\\b${q}\\s*-\\s*${p}\\b`).test(code) &&
            pairs.every(([a, b]) => a <= b + 1) && Math.max(...pairs.map(([a, b]) => b - a)) >= 2) {
          add({ id: "sliding-window", name: "Sliding window", why: `\`${p}\` and \`${q}\` bound a part of \`${array}\` that only moves forward`, lines: uses([p, q]), variables: [array, p, q], pointers: { left: p, right: q, window: true } });
        } else if (values.length > 1 && rising(ps) && rising(qs) && moves(ps) > 1 && moves(qs) > 2 && pairs.every(([a, b]) => a <= b + 1)) {
          // one index reads every cell, the other says where the next kept one goes
          const cell = (v: string) => `${array}\\s*\\[\\s*(?:\\+\\+)?\\s*${v}\\s*(?:\\+\\+|\\+\\s*1)?\\s*\\]`;
          const kept = linesWith(new RegExp(`${cell(p)}\\s*=(?!=).*${cell(q)}|swap\\s*\\(\\s*(${cell(p)}\\s*,\\s*${cell(q)}|${cell(q)}\\s*,\\s*${cell(p)})`));
          if (kept.length) add({ id: "two-pointers", name: "Two pointers (read and write)", why: `\`${q}\` reads \`${array}\` while \`${p}\` marks where the next kept value goes`, lines: kept, variables: [array, p, q], pointers: { left: p, right: q, window: false } });
        }
      }
    }
    // a window of fixed size: the value that falls out sits a fixed way back
    for (const i of indexes) {
      const back = linesWith(new RegExp(`\\b${array}\\s*\\[\\s*${i}\\s*-\\s*\\w+\\s*\\]`))
        // maybe through a test: `now -= vowel(s[i - k])`, `if (vowel(s[i - k])) now--`
        .filter((l) => new RegExp(`-=?\\s*(?:\\w+\\s*\\(\\s*)?${array}\\s*\\[\\s*${i}\\s*-(?!\\s*1\\s*\\])|\\bif\\s*\\(.*\\b${array}\\s*\\[\\s*${i}\\s*-(?!\\s*1\\s*\\]).*\\)\\s*(?:\\w+\\s*(?:--|-=)|--\\s*\\w)`).test(lines[l - 1]));
      if (back.length && during(i, i).length === 1 && shots.filter((s) => back.includes(s.line)).length >= 2) {
        add({ id: "sliding-window", name: "Sliding window", why: `each step adds a value of \`${array}\` and drops the one that falls out`, lines: back, variables: [array, i] });
      }
    }
  }
  // in a sorted list: too close, and the front one moves on; too far apart, and the back one follows
  for (const m of code.matchAll(/\b(\w+)\s*\[\s*(\w+)\s*\]\s*-\s*\1\s*\[\s*(\w+)\s*\]/g)) {
    const [, array, front, back] = m;
    const on = (v: string) => linesWith(new RegExp(`\\b${v}\\s*\\+\\+|\\+\\+\\s*${v}\\b`)).filter((l) => !new RegExp(`\\bfor\\b[^;]*;[^;]*;[^;)]*${v}`).test(lines[l - 1]));
    const at = [...on(front), ...on(back)];
    const inOrder = states(array).some((s) => { const a = numbers(s); return a && rising(a) && new Set(a).size > 1; });
    if (sorted || front === back || !on(front).length || !on(back).length || !inOrder || stops(lines, shots, at) < 2 || found.some((f) => ["sliding-window", "two-pointers", "fast-slow"].includes(f.id))) continue;
    add({ id: "two-pointers", name: "Two pointers in one direction", why: `\`${front}\` moves on when the two values of \`${array}\` are too close, \`${back}\` when they are too far apart`, lines: at, variables: [array, back, front] });
  }
  // one cell comes in and one goes out, always the same way apart
  for (const m of code.matchAll(/\b(\w+)\s*-=\s*(\w+)\s*\[([^\]]*)\]/g)) {
    const [, sum, array, gone] = m;
    const into = [...code.matchAll(new RegExp(`\\b${sum}\\s*\\+=\\s*${array}\\s*\\[([^\\]]*)\\]`, "g"))].map((x) => x[1]);
    const i = gone.match(/[A-Za-z_]\w*/g)?.find((v) => new RegExp(`\\bfor\\s*\\([^;]*\\b${v}\\s*=`).test(code)) ?? gone.match(/[A-Za-z_]\w*/)?.[0];
    const back = (e: string) => new RegExp(`-\\s*${i}\\b`).test(e);
    const steady = (e: string) => new RegExp(`\\b${i}\\b`).test(e) && !/[*/%]|\+\+|--/.test(e);
    if (!i || !steady(gone) || !into.some((e) => steady(e) && back(e) === back(gone) && e.replace(/\s/g, "") !== gone.replace(/\s/g, ""))) continue;
    const at = [linesWith(new RegExp(`\\b${sum}\\s*-=\\s*${array}\\s*\\[`)), linesWith(new RegExp(`\\b${sum}\\s*\\+=\\s*${array}\\s*\\[`))];
    if (at.every((l) => shots.filter((s) => l.includes(s.line)).length >= 2)) {
      add({ id: "sliding-window", name: "Sliding window", why: `each step adds a value of \`${array}\` to \`${sum}\` and drops the one that falls out`, lines: at.flat(), variables: [array, i] });
    }
  }
  // the window itself waits in a queue, next to its sum
  const drop = code.match(/\b(\w+)\s*-=\s*(\w+)\s*\.\s*front\s*\(\s*\)/);
  if (drop) {
    const [, sum, held] = drop;
    const put = code.match(new RegExp(`\\b${held}\\s*\\.\\s*(?:push|push_back|emplace|emplace_back)\\s*\\(([^;]*)\\)\\s*;`))?.[1].trim();
    const into = put ? lines.flatMap((l, i) => (l.replace(/\s/g, "").includes(`${sum}+=${put.replace(/\s/g, "")}`) ? [i + 1] : [])) : [];
    const out = linesWith(new RegExp(`\\b${sum}\\s*-=\\s*${held}\\b`));
    if ([into, out].every((at) => shots.filter((s) => at.includes(s.line)).length >= 2)) {
      add({ id: "sliding-window", name: "Sliding window", why: `\`${held}\` holds the window and \`${sum}\` its sum: values come in at the back and leave at the front`, lines: [...into, ...out], variables: [held, sum] });
    }
  }
  // the read place is a range-for: `for (x : a) if (...) a[kept++] = x`
  for (const m of code.matchAll(/\bfor\s*\([^;:()]*\b(\w+)\s*:\s*(\w+)\s*\)/g)) {
    const [, x, array] = m;
    const put = new RegExp(`\\b${array}\\s*\\[\\s*(?:(\\w+)\\s*\\+\\+|\\+\\+\\s*(\\w+))\\s*\\]\\s*=\\s*${x}\\s*;`);
    const kept = code.slice(m.index! + 3).split(/\b(?:for|while)\b/)[0].match(put); // in this loop, not a later one
    const at = linesWith(put);
    if (kept && shots.filter((s) => at.includes(s.line)).length >= 2) {
      const next = kept[1] ?? kept[2];
      add({ id: "two-pointers", name: "Two pointers (read and write)", why: `\`${x}\` reads \`${array}\` while \`${next}\` marks where the next kept value goes`, lines: at, variables: [array, next] });
    }
  }
  // one index each over two sequences, compared cell by cell
  const member = "\\s*(?:\\.\\s*\\w+|\\[\\s*\\d\\s*\\])?";
  for (const [a, ofA] of indexed) {
    for (const [b, ofB] of indexed) {
      if (a === b || sorted) continue;
      for (const p of ofA) {
        for (const q of ofB) {
          const test = linesWith(new RegExp(`\\b${a}\\s*\\[\\s*${p}\\s*\\]${member}\\s*(<=?|>=?|==|!=)\\s*${b}\\s*\\[\\s*${q}\\s*\\]`));
          if (p === q || !test.length) continue;
          const pairs = together(p, q);
          const [ps, qs] = [pairs.map(([x]) => x), pairs.map(([, y]) => y)];
          if (moves(ps) < 3 || moves(qs) < 3 || !((rising(ps) && rising(qs)) || (falling(ps) && falling(qs)))) continue;
          add({ id: "two-pointers", name: "Two pointers over two sequences", why: `\`${p}\` walks \`${a}\` and \`${q}\` walks \`${b}\`, one step at a time`, lines: test, variables: [a, p, b, q] });
        }
      }
    }
  }

  // the same when the cells are compared through a variable: each index has its own list and its own end
  for (const m of code.matchAll(/\bwhile\s*\(\s*(\w+)\s*(?:<|!=)[^;{&|]+&&\s*(\w+)\s*(?:<|!=)[^;{&|]+(?:&&[^;{]*)?\)/g)) {
    const [, p, q] = m;
    const list = (v: string, other: string) => [...indexed].find(([, by]) => by.has(v) && !by.has(other))?.[0];
    const [a, b] = [list(p, q), list(q, p)];
    const at = linesWith(new RegExp(`\\b(${p}|${q})\\s*\\+\\+|\\+\\+\\s*(${p}|${q})\\b`));
    const pairs = together(p, q);
    if (sorted || p === q || !a || !b || pairs.length < 4 || ![0, 1].every((k) => rising(pairs.map((x) => x[k])) && moves(pairs.map((x) => x[k])) >= 3)) continue;
    add({ id: "two-pointers", name: "Two pointers over two sequences", why: `\`${p}\` walks \`${a}\` and \`${q}\` walks \`${b}\`, and whichever is behind moves on`, lines: at, variables: [a, p, b, q] });
  }
  // the window is what a set holds: values leave at its start until the next one fits
  for (const m of code.matchAll(/\bwhile\s*\([^;{]*?\b(\w+)\s*\.\s*(?:count|contains|find)\s*\(\s*([^;{]*?)\s*\)[^;{]*\)\s*\{?\s*\1\s*\.\s*erase\s*\([^;]*?(\w+)\s*\+\+[^;]*;/g)) {
    const [, held, next, start] = m;
    const puts = linesWith(new RegExp(`\\b${held}\\s*\\.\\s*(insert|emplace)\\s*\\(`));
    const sizes = states(held).flatMap((s) => (s.kind === "set" ? [s.items.length] : []));
    if (stops(lines, shots, puts) >= 3 && sizes.length >= 4 && Math.max(...sizes) >= 2) {
      add({ id: "sliding-window", name: "Sliding window", why: `\`${held}\` holds the window: \`${start}\` moves on until \`${next}\` fits`, lines: [...new Set([...puts, ...linesWith(new RegExp(`\\b${held}\\s*\\.\\s*erase`))])], variables: [held, start] });
    }
  }

  // what came in first leaves first, by its place in the list
  for (const m of code.matchAll(/\b(\w+)\s*\.\s*erase\s*\(\s*(?:\1\s*\.\s*find\s*\(\s*)?(\w+)\s*\[\s*(\w+)\s*(\+\+|-\s*\w+)?\s*\]/g)) {
    const [, held, source, start, step] = m;
    const puts = linesWith(new RegExp(`\\b${held}\\s*\\.\\s*(insert|emplace)\\s*\\(`));
    const sizes = states(held).flatMap((s) => (s.kind === "set" ? [s.items.length] : []));
    const onward = step || new RegExp(`\\b${start}\\s*\\+\\+|\\+\\+\\s*${start}\\b`).test(code);
    if (held !== source && !recursive && onward && stops(lines, shots, puts) >= 3 && sizes.length >= 4 && Math.max(...sizes) >= 2 && sizes.some((v, k) => k > 0 && v < sizes[k - 1])) {
      add({ id: "sliding-window", name: "Sliding window", why: `\`${held}\` holds the window: a new value goes in, and the oldest one leaves`, lines: [...new Set([...puts, ...linesWith(new RegExp(`\\b${held}\\s*\\.\\s*erase`))])], variables: [held, source] });
    }
  }

  // ── numbers ───────────────────────────────────────────────────────────────
  // Kadane: a scalar holds, after each value, the best sum ending there
  for (const array of names) {
    const all = states(array).flatMap((s) => numbers(s) ? [numbers(s)!] : []);
    const a = all.at(-1);
    if (!a || a.length < 4 || !a.some((v) => v < 0) || !a.some((v) => v > 0)) continue;
    const ending = a.reduce<number[]>((e, v, i) => [...e, i ? Math.max(v, e[i - 1] + v) : v], []);
    const floored = a.reduce<number[]>((e, v, i) => [...e, Math.max(0, (i ? e[i - 1] : 0) + v)], []);
    const plain = a.reduce<number[]>((e, v, i) => [...e, (i ? e[i - 1] : 0) + v], []);
    for (const name of scalars) {
      const held = states(name).map(number);
      const wanted = [ending, floored].find((w) => distinct(w).length >= 3 && !same(w, plain) && follows(held, distinct(w)));
      const grows = linesWith(new RegExp(`\\b${name}\\s*\\+=|\\b${name}\\s*=(?!=).*(\\b${name}\\s*\\+(?!\\+)|\\+\\s*${name}\\b)`));
      if (wanted && grows.length) {
        add({ id: "kadane", name: "Kadane's maximum subarray", why: `\`${name}\` is the best sum ending at each value of \`${array}\`, dropped when it stops helping`, lines: grows, variables: [name, array] });
      }
    }
  }
  // sieve: what is left standing are the primes
  for (const name of names) {
    const all = states(name).flatMap((s) => numbers(s) ? [numbers(s)!] : []);
    const last = all.at(-1);
    if (last && last.length >= 9 && all.length >= 3) {
      const least = (v: number) => { let d = 2; while (d * d <= v && v % d) d++; return d * d <= v ? d : v; };
      if (last.slice(2).every((v, i) => v === least(i + 2) || (v === 0 && least(i + 2) === i + 2))) {
        add({ id: "sieve", name: "Sieve of smallest prime factors", why: `each cell of \`${name}\` ends up with the smallest prime that divides its place`, lines: uses([name]), variables: [name] });
      }
    }
    if (!last || last.length < 9 || all.length < 4 || !last.every((v) => v === 0 || v === 1)) continue;
    const prime = (v: number) => { for (let d = 2; d * d <= v; d++) if (v % d === 0) return false; return true; };
    const flags = last.slice(2).map((v, i) => (v === 1) === prime(i + 2));
    if (flags.every((v) => v) || flags.every((v) => !v)) {
      add({ id: "sieve", name: "Sieve of Eratosthenes", why: `multiples are struck out of \`${name}\` until only primes are left`, lines: uses([name]), variables: [name] });
    }
  }
  // the same with a set: multiples are taken out
  for (const m of code.matchAll(/\b(\w+)\s*\+=\s*(\w+)[^;]*?\)\s*\{?\s*(\w+)\s*\.\s*erase\s*\(\s*\1\s*\)/g)) {
    const s = states(m[3]).at(-1);
    const left = s?.kind === "set" ? s.items.map(Number).sort((a, b) => a - b) : [];
    const at = linesWith(new RegExp(`\\b${m[3]}\\s*\\.\\s*erase\\s*\\(`));
    if (left.length >= 4 && left.every((v) => { for (let d = 2; d * d <= v; d++) if (v % d === 0) return false; return v >= 2; }) && states(m[3]).length >= 3 && stops(lines, shots, at) >= 2) {
      add({ id: "sieve", name: "Sieve of Eratosthenes", why: `multiples of \`${m[2]}\` are taken out of \`${m[3]}\` until only primes are left`, lines: at, variables: [m[3]] });
    }
  }
  // Euclid: (a, b) becomes (b, a mod b) until nothing is left
  if (code.includes("%")) {
    for (const a of scalars) {
      for (const b of scalars) {
        if (a === b || !new RegExp(`\\b${a}\\s*%=?\\s*${b}\\b`).test(code)) continue;
        const pairs = together(a, b);
        const euclid = pairs.some((start, from) => {
          if (!(start[0] > 0 && start[1] > 0)) return false;
          const chain = [start];
          while (chain.at(-1)![1] !== 0) chain.push([chain.at(-1)![1], chain.at(-1)![0] % chain.at(-1)![1]]);
          return chain.length >= 4 && follows(pairs.slice(from), chain);
        });
        if (euclid) {
          add({ id: "gcd", name: "Euclid's greatest common divisor", why: `\`${a}\` and \`${b}\` become \`${b}\` and the remainder until it is 0`, lines: linesWith(/%/), variables: [a, b] });
        }
      }
    }
  }

  // ── cheapest node first ───────────────────────────────────────────────────
  const costs = nodeCosts(shots, names);
  const holds = (as: string) => names.some((n) => states(n).some((s) => s.kind === "seq" && s.as === as));
  const gridCosts = nodeCosts(shots, names, gridNumbers);
  const settled = cheapestFirst(code, shots, names, costs, gridCosts, nodeCosts(shots, names, orMinusOne));
  const about = settled ? [...new Set([settled.cost, settled.by].filter((n) => n !== undefined))] : [];
  if (settled && settled.path !== undefined) {
    const { path, by } = settled;
    const order = `nodes are settled one at a time, always the cheapest${by ? ` in \`${by}\`` : ""}`;
    add(path
      ? { id: "dijkstra", name: "Dijkstra's shortest paths", why: `${order}, and a cost is the cost so far plus an edge`, lines: settled.lines, variables: about }
      : { id: "prim", name: "Prim's minimum spanning tree", why: `${order}, and a cost is one edge, not a path`, lines: settled.lines, variables: about });
  }

  // every edge again and again, in any order: no node is ever settled
  const ends = code.match(/\b(\w+)\s*\.\s*(?:push|emplace)_front\b/)?.[1];
  const zeroOne = !settled && ends && holds("deque") && [...costs, ...gridCosts].length > 0 && ["(push|emplace)_back", "(front|pop_front)"].every((f) => new RegExp(`\\b${ends}\\s*\\.\\s*${f}\\b`).test(code));
  if (zeroOne) {
    add({ id: "bfs", name: "Breadth-first search (0-1 weights)", why: `a step that costs nothing goes to the front of \`${ends}\`, any other to the back, so the nearest node is always first`, lines: uses([ends]), variables: [ends, ...costs.slice(0, 1)] });
  }
  if (!settled && !zeroOne && !holds("heap") && !holds("queue")) {
    for (const cost of costs) {
      const at = [...code.matchAll(new RegExp(`\\b${cost}\\s*\\[((?:[^\\[\\]]|\\[[^\\]]*\\])*)\\]`, "g"))].map((m) => m[1].trim());
      const adds = linesWith(new RegExp(`\\b${cost}\\s*\\[(?:[^\\[\\]]|\\[[^\\]]*\\])*\\]\\s*\\+(?!\\+|\\s*\\d)`));
      // a table reads a cell some way back (`i - coin`); an edge names both ends
      if (new Set(at).size < 2 || at.some((i) => /[-+]/.test(i.replace(/\[[^\]]*\]/g, ""))) || shots.filter((s) => adds.includes(s.line)).length < 4) continue;
      // the nearest open node is searched for by the library and struck off
      const open = code.match(/\bmin_element\s*\(\s*(\w+)\s*\.\s*begin/)?.[1];
      if (open && open !== cost && new RegExp(`\\b${open}\\s*\\.\\s*erase\\s*\\(`).test(code)) {
        add({ id: "dijkstra", name: "Dijkstra's shortest paths", why: `the cheapest node in \`${open}\` is taken each time, and a cost is the cost so far plus an edge`, lines: [...linesWith(/\bmin_element\s*\(/), ...adds], variables: [cost, open] });
        continue;
      }
      add({ id: "bellman-ford", name: "Bellman-Ford shortest paths", why: `every edge is tried in rounds, and \`${cost}\` only falls`, lines: adds, variables: [cost] });
    }
  }
  // the same, but only nodes whose cost fell are tried again
  if (!settled && holds("queue")) {
    for (const cost of costs) {
      const relax = linesWith(new RegExp(`\\b${cost}\\s*\\[[^;]*\\]\\s*=(?!=)|\\b${cost}\\s*\\[[^\\]]*\\]\\s*\\+[^;]*<\\s*${cost}\\s*\\[|\\b${cost}\\s*\\[[^;]*>\\s*${cost}\\s*\\[[^\\]]*\\]\\s*\\+`));
      const weighed = new RegExp(`\\b${cost}\\s*\\[[^\\]]*\\]\\s*\\+\\s*(?!1\\b)[A-Za-z_]`).test(code);
      // a node leaves the queue unmarked, so it may come back
      const back = code.match(/\b(\w+)\s*=\s*\w+\s*\.\s*front\s*\(\s*\)\s*;[^{}]*?\b(\w+)\s*\[\s*\1\s*\]\s*=\s*(?:false|0)\s*;/);
      if (weighed && back && relax.length) {
        add({ id: "bellman-ford", name: "Bellman-Ford with a queue (SPFA)", why: `a node whose \`${cost}\` falls goes back into the queue, so its edges are tried again`, lines: relax, variables: [cost] });
      }
    }
  }
  // all pairs: is the way through a third node shorter?
  const via = code.match(/\b(\w+)\s*\[\s*(\w+)\s*\]\s*\[\s*(\w+)\s*\]\s*(\+|&&?|\*)\s*\1\s*\[\s*\3\s*\]\s*\[\s*(\w+)\s*\]/);
  if (via) {
    const [, table, , mid, sign, to] = via;
    const at = linesWith(new RegExp(`\\b${table}\\b.*\\[\\s*${mid}\\s*\\]`));
    const changes = (n: string) => distinct(shots.flatMap(({ vars }) => number(vars.get(n)) ?? [])).length;
    // the node in between stays while all pairs are tried; in an interval table it moves fastest
    if (changes(mid) >= 3 && changes(mid) * 2 < changes(to) && (sign !== "*" || /\b(max|min)\s*\(|\bif\b/.test(at.map((l) => lines[l - 1]).join(" ")))) {
      add({ id: "floyd-warshall", name: sign === "+" ? "Floyd-Warshall shortest paths" : sign === "*" ? "Floyd-Warshall best products" : "Transitive closure (Floyd-Warshall)", why: `each pair in \`${table}\` is tried through every other node`, lines: at, variables: [table] });
    }
  }
  // finished nodes, last one first: every edge then points forward
  if (recursive) {
    for (const graph of names) {
      const s = states(graph).at(-1);
      // an edge may carry its length: `(4, 7)`
      const listed = s?.kind === "seq" && !s.as && s.items.length >= 4 && s.items.every((v) => /^\[(\(\d+, [^()]*\)(, )?)*\]$/.test(String(v)));
      const keys = s?.kind === "map" ? s.pairs.map((p) => String(p.key)) : [];
      const words = s?.kind === "map" && s.pairs.every((p) => /^\[.*\]$/.test(String(p.value))) ? s.pairs.map((p) => (String(p.value).match(/[\w-]+/g) ?? []).map((w) => keys.indexOf(w))) : undefined;
      const next = words ?? (listed ? s.items.map((v) => [...String(v).matchAll(/\((\d+), /g)].map((m) => Number(m[1]))) : s?.kind === "matrix" ? s.rows.map((row) => row.map((v) => (typeof v === "string" ? Number(v.match(/^\((\d+), /)?.[1] ?? NaN) : v) as unknown)) : undefined);
      if (!next || next.length < 4 || next.flat().length < 3 || !next.flat().every((v) => Number.isInteger(v) && Number(v) >= 0 && Number(v) < next.length)) continue;
      const forward = (a: Item[] | undefined, step: 1 | -1) => a?.length === next.length && new Set(a).size === a.length && next.every((row, u) =>
        a.includes(u) && row.every((v) => step * (a.indexOf(v as number) - a.indexOf(u)) > 0));
      for (const name of names) {
        if (name === graph) continue;
        const all = states(name).flatMap((x) => (x.kind === "seq" ? [words ? { ...x, items: x.items.map((v) => keys.indexOf(String(v))) } : x] : []));
        const done = all.find((x) => forward(x.items, -1) || (x.as === "stack" && forward(x.items, 1)));
        if (!done) continue;
        // used in this order: an edge says what must come first. A search for
        // rings on the way tells it from any other walk that lists nodes last
        const waits = names.some((n) => { const seen = new Set(states(n).flatMap((x) => numbers(x) ?? [])); return seen.size === 3 && [0, 1, 2].every((v) => seen.has(v)); });
        // or a node that several others need, listed once: no walk over a tree
        const shared = !!words && new Set(next.flat()).size < next.flat().length;
        const told = words ? (output.join(" ").match(/[\w-]+/g) ?? []).map((w) => keys.indexOf(w)) : output.join(" ").match(/\d+/g)?.map(Number) ?? [];
        if ((waits || shared) && follows(told, done.items)) {
          add({ id: "topological-sort", name: "Topological sort", why: `\`${name}\` gets each node after all it points to, which is what it needs first`, lines: uses([name]), variables: [name, graph] });
        }
        const turned = [...done.items].reverse();
        if (done.as === "stack" || all.some((x) => same(x.items, turned)) || follows(output.join(" ").match(/\d+/g)?.map(Number) ?? [], turned)) {
          add({ id: "topological-sort", name: "Topological sort", why: `\`${name}\` gets each node after all it points to, and is then read backwards`, lines: uses([name]), variables: [name, graph] });
        }
      }
    }
  }
  // a node of a segment tree is made from nodes 2v and 2v + 1
  for (const m of code.matchAll(/\b(\w+)\s*\[\s*(\w+)\s*\]\s*=(?!=)([^;]*);/g)) {
    const [, table, node, value] = m;
    const twice = `(?:2\\s*\\*\\s*${node}|${node}\\s*\\*\\s*2|${node}\\s*<<\\s*1)`;
    const kids = [...code.matchAll(new RegExp(`\\b(\\w+)\\s*=\\s*\\(?\\s*${twice}`, "g"))].map((k) => k[1]);
    const child = [...value.matchAll(new RegExp(`\\b${table}\\s*\\[([^\\]]*)\\]`, "g"))].map((k) => k[1]);
    if (child.length < 2 || new Set(child).size < 2 || !child.every((c) => new RegExp(`^\\W*${twice}|^\\s*(?:${["$^", ...kids].join("|")})\\b`).test(c))) continue;
    const at = linesWith(new RegExp(`\\b${table}\\s*\\[\\s*${node}\\s*\\]\\s*=(?!=)`));
    if (stops(lines, shots, at) >= 3) {
      add({ id: "segment-tree", name: "Segment tree", why: `each cell of \`${table}\` joins the two cells at twice its place, so it covers both their ranges`, lines: at, variables: [table] });
    }
  }
  // a Fenwick tree steps by the lowest set bit, up to add and down to sum
  const steps = ["\\+", "-"].map((sign) => linesWith(new RegExp(`\\b(\\w+)\\s*(?:${sign}=|=\\s*\\1\\s*${sign})\\s*\\(?\\s*\\1\\s*&\\s*\\(?\\s*-\\s*\\1\\b`)));
  // the same steps in other words: off with the lowest bit, or the places counted from 0
  steps[0].push(...linesWith(/\b(\w+)\s*(?:\|=\s*\(?\s*\1\s*\+\s*1\b|=\s*\1\s*\|\s*\(\s*\1\s*\+\s*1\s*\))/));
  steps[1].push(...linesWith(/\b(\w+)\s*(?:&=\s*\(?\s*\1\s*-\s*1\b|=\s*\1\s*&\s*\(\s*\1\s*-\s*1\s*\)|=\s*\(\s*\1\s*&\s*\(\s*\1\s*\+\s*1\s*\)\s*\)\s*-\s*1\b)/));
  if (steps.every((at) => shots.some((s) => at.includes(s.line)))) {
    add({ id: "fenwick-tree", name: "Fenwick tree", why: "places move up and down by their lowest set bit, to add to and to sum a prefix", lines: [...steps[0], ...steps[1]], variables: [] });
  }
  // a window of fixed length, kept as counts: one value in, the one that falls out off
  for (const m of code.matchAll(/\b(\w+)\s*\[[^;=]*?\b(\w+)\s*\[\s*(\w+)\s*-[^[\]]+\][^;=[]*\]\s*(?:--|-=\s*1\b)|--\s*(\w+)\s*\[\s*(\w+)\s*\[\s*(\w+)\s*-[^[\]]+\]/g)) {
    const [held, array, i] = [m[1] ?? m[4], m[2] ?? m[5], m[3] ?? m[6]];
    const cell = `${held}\\s*\\[\\s*${array}\\s*\\[\\s*${i}\\s*\\][^;=\\[]*\\]|${held}\\s*\\[\\s*${array}\\s*\\[\\s*${i}\\s*\\]`;
    const into = linesWith(new RegExp(`\\b(?:${cell})\\s*(?:\\+\\+|\\+=\\s*1\\b)|\\+\\+\\s*(?:${cell})`));
    const out = linesWith(new RegExp(`\\b${held}\\s*\\[.*\\b${array}\\s*\\[\\s*${i}\\s*-`));
    if ([into, out].every((at) => shots.filter((s) => at.includes(s.line)).length >= 2)) {
      add({ id: "sliding-window", name: "Sliding window", why: `\`${held}\` counts the values of \`${array}\` in the window: one comes in at \`${i}\`, the one that falls out is taken off`, lines: [...into, ...out], variables: [held, array, i] });
    }
  }
  // the library makes every order in turn
  const orders = linesWith(/\bnext_permutation\s*\(/);
  if (/\bwhile\s*\([^;]*\bnext_permutation\s*\(/.test(code) && shots.filter((s) => orders.includes(s.line)).length >= 2) {
    add({ id: "every-order", name: "Brute force over every order", why: "each possible order is made in turn and tried", lines: orders, variables: [] });
  }
  // the earliest node each one can get back to
  const low = code.match(/\b(\w+)\s*\[\s*(\w+)\s*\]\s*=\s*(?:std\s*::\s*)?min\s*\(\s*\1\s*\[\s*\2\s*\]\s*,\s*\1\s*\[\s*(\w+)\s*\]\s*\)/);
  if (recursive && low) {
    const at = linesWith(new RegExp(`\\b${low[1]}\\s*\\[[^\\]]*\\]\\s*=(?!=)`));
    if (shots.some((s) => at.includes(s.line))) {
      const groups = holds("stack");
      add({ id: "low-link", name: groups ? "Tarjan's strongly connected components" : "Bridges and articulation points", why: `\`${low[1]}\` is the earliest node each node can get back to${groups ? "; a node that only reaches itself closes a group on the stack" : ""}`, lines: at, variables: [low[1]] });
    }
  }
  // Kahn: a node joins the queue when nothing points at it any more
  const listed = linesWith(/--\s*\w+\s*\[[^;]*==\s*0/).some((l) => /\bpush_back\s*\(/.test(`${lines[l - 1]} ${lines[l] ?? ""}`)) || [...code.matchAll(/\bif\s*\([^;]*==\s*0\s*\)\s*\{?\s*(\w+)\s*\.\s*push_back\b/g)].some((m) => new RegExp(`<\\s*(\\(\\s*int\\s*\\)\\s*)?${m[1]}\\s*\\.\\s*size|:\\s*${m[1]}\\s*\\)`).test(code));
  if (holds("queue") || holds("heap") || holds("stack") || listed) {
    for (const name of names) {
      const all = distinct(states(name).flatMap((s) => (s.kind === "map" ? [s.pairs.map((p) => Number(p.value))] : numbers(s) ? [numbers(s)!] : [])));
      const down = linesWith(new RegExp(`--\\s*${name}\\s*\\[|\\b${name}\\s*\\[(?:[^\\[\\]]|\\[[^\\]]*\\])*\\]\\s*(--|-=\\s*1\\b)`));
      const high = Math.max(0, ...all.map((a) => a.reduce((x, y) => x + y, 0)));
      if (down.length && all.length && high >= 3 && all.at(-1)!.length >= 3 && all.at(-1)!.every((v) => v === 0) && shots.filter((s) => down.includes(s.line)).length >= 3) {
        add({ id: "topological-sort", name: "Topological sort", why: `\`${name}\` counts what each node still waits for; at 0 it is ready`, lines: down, variables: [name] });
      }
    }
  }

  // whatever waits for nothing any more is taken out, and struck off the lists of the others
  for (const name of names) {
    const all = states(name).flatMap((s) => (s.kind === "map" ? [new Map(s.pairs.map((p) => [String(p.key), String(p.value)]))] : []));
    const nothing = (v: string | undefined) => /^[[{]\s*[\]}]$/.test(v ?? "");
    const full = all[all.reduce((best, m, k) => (m.size >= all[best].size ? k : best), 0)];
    if (!full || full.size < 4 || [...full.values()].filter((v) => /^[[{]\s*[^\]}\s]/.test(v)).length < 2) continue;
    const gone = all.flatMap((m, k) => (k ? [...all[k - 1]].filter(([key]) => !m.has(key)) : []));
    const at = linesWith(new RegExp(`\\b${name}\\s*\\.\\s*erase\\s*\\(`));
    if (gone.length >= 3 && gone.every(([, v]) => nothing(v)) && at.length) {
      add({ id: "topological-sort", name: "Topological sort", why: `\`${name}\` lists what each one still waits for; one that waits for nothing goes next and is struck off the other lists`, lines: at, variables: [name] });
    }
  }
  // or only a number of them, and it goes out when that is 0
  for (const name of names) {
    const all = distinct(states(name).flatMap((s) => (s.kind === "map" ? [s.pairs.map((p) => ({ key: String(p.key), n: Number(p.value) }))] : [])));
    const full = all.findLastIndex((m) => m.length === Math.max(...all.map((x) => x.length)) && m.length >= 4);
    const run = all.slice(Math.max(0, full));
    const down = linesWith(new RegExp(`--\\s*${name}\\s*\\[|\\b${name}\\s*\\[(?:[^\\[\\]]|\\[[^\\]]*\\])*\\]\\s*(--|-=\\s*1\\b)`));
    if (full < 0 || !down.length || run[0].every(({ n }) => n === 0) || !run[0].some(({ n }) => n === 0)) continue;
    const gone = run.flatMap((m, k) => (k ? run[k - 1].filter(({ key }) => !m.some((p) => p.key === key)) : []));
    const falls = run.every((m, k) => k === 0 || m.every(({ key, n }) => n <= (run[k - 1].find((p) => p.key === key)?.n ?? -1)));
    if (falls && gone.length >= 4 && gone.every(({ n }) => n <= 1)) {
      add({ id: "topological-sort", name: "Topological sort", why: `\`${name}\` counts what each one still waits for; at 0 it goes next and is taken out`, lines: down, variables: [name] });
    }
  }
  // the same count, kept as a field of each node
  const field = code.match(/(?<=!\s*)--\s*\w+\s*(?:\[[^\]]*\])?\s*(?:\.|->)\s*(\w+)\s*\)|--\s*\w+\s*(?:\[[^\]]*\])?\s*(?:\.|->)\s*(\w+)\s*==\s*0|\b\w+\s*(?:\[[^\]]*\])?\s*(?:\.|->)\s*(\w+)\s*--\s*;\s*if\s*\([^;]*(?:\.|->)\s*\3\s*==\s*0/);
  if (field && (holds("queue") || holds("deque") || holds("stack"))) {
    const count = field[1] ?? field[2] ?? field[3];
    const down = linesWith(new RegExp(`--\\s*\\w+[^;=]*(?:\\.|->)\\s*${count}\\b|(?:\\.|->)\\s*${count}\\s*--`));
    if (new RegExp(`(?:\\.|->)\\s*${count}\\s*(\\+\\+|\\+=)|\\+\\+\\s*\\w+[^;=]*(?:\\.|->)\\s*${count}\\b`).test(code) && shots.filter((s) => down.includes(s.line)).length >= 3) {
      add({ id: "topological-sort", name: "Topological sort", why: `\`${count}\` says how many others each node still waits for; at 0 it joins the queue`, lines: down, variables: [] });
    }
  }

  // ── tables ────────────────────────────────────────────────────────────────
  // prefix sums: each cell is the one before plus a value of another array
  for (const name of names) {
    const table = sequence(states(name).at(-1));
    // two cells taken from each other: the sum of a range
    const ranged = new RegExp(`\\b${name}\\s*\\[[^\\]]*\\]\\s*-\\s*(?:\\([^;,]{0,20}\\?\\s*)?${name}\\s*\\[`).test(code);
    const built = new RegExp(`\\b${name}\\s*\\[[^\\]]*\\]\\s*=(?!=)[^;]*\\b${name}\\s*\\[\\s*\\w+\\s*[-+]\\s*1\\s*\\]\\s*\\+`).test(code);
    if (!table || table.length < 4 || (states(name).length < 3 && !ranged && !(built && states(name).length === 2)) || !table.every((v) => typeof v === "number")) continue;
    for (const source of names) {
      const base = sequence(states(source).at(-1));
      if (source === name || !base || base.length < 3 || !base.every((v) => typeof v === "number" && (v !== 0 || ranged)) || new Set(base).size < 2) continue;
      const t = table as number[];
      const a = base as number[];
      const offset = t.length === a.length + 1 ? 1 : t.length === a.length ? 0 : -1;
      // up to its own value, or only what comes before it
      const sums = (t: number[], a: number[]) => t.every((v, i) => i === 0 || v === t[i - 1] + a[i - offset]) || (offset === 0 && t[0] === 0 && t.every((v, i) => i === 0 || v === t[i - 1] + a[i - 1]));
      if (offset < 0) continue;
      if (sums(t, a)) add({ id: "prefix-sum", name: "Prefix sum", why: `each cell of \`${name}\` is the one before plus a value of \`${source}\``, lines: uses([name]), variables: [name, source] });
      else if (sums([...t].reverse(), [...a].reverse())) add({ id: "prefix-sum", name: "Suffix sum", why: `each cell of \`${name}\` is the one after it plus a value of \`${source}\``, lines: uses([name]), variables: [name, source] });
    }
  }

  // or the list grows by its last cell plus the next value, and two cells give the sum between them
  for (const m of code.matchAll(/\b(\w+)\s*\.\s*(?:push_back|emplace_back)\s*\([^;]*\b\1\s*\.\s*back\s*\(\s*\)\s*\+|\b(\w+)\s*\.\s*(?:push_back|emplace_back)\s*\([^;]*\+\s*\2\s*\.\s*back\s*\(/g)) {
    const name = m[1] ?? m[2];
    const at = linesWith(new RegExp(`\\b${name}\\s*\\.\\s*(push|emplace)_back\\s*\\([^;]*\\b${name}\\s*\\.\\s*back\\b`));
    if (new RegExp(`\\b${name}\\s*\\[[^\\]]*\\]\\s*-\\s*${name}\\s*\\[`).test(code) && stops(lines, shots, at) >= 3) {
      add({ id: "prefix-sum", name: "Prefix sum", why: `\`${name}\` grows by its last cell plus the next value, so two cells give the sum between them`, lines: at, variables: [name] });
    }
  }
  // the same on a grid: a cell is the sum of the block above and left of it
  const grids = names.flatMap((name) => {
    const s = states(name).at(-1);
    return s?.kind === "matrix" && s.rows.length >= 2 && gridNumbers(s) ? [{ name, rows: s.rows as number[][] }] : [];
  });
  for (const { name, rows: t } of grids) {
    const source = grids.find(({ name: other, rows: a }) => {
      const edge = t.length - a.length;
      const at = (r: number, c: number) => t[r]?.[c] ?? 0;
      return other !== name && (edge === 0 || edge === 1) && a[0].length >= 2 && new Set(a.flat()).size >= 2 && a.every((row, r) => row.every((v, c) =>
        at(r + edge, c + edge) - at(r + edge - 1, c + edge) - at(r + edge, c + edge - 1) + at(r + edge - 1, c + edge - 1) === v));
    });
    if (source && states(name).length >= 3) {
      add({ id: "prefix-sum", name: "Prefix sum", why: `each cell of \`${name}\` is the sum of \`${source.name}\` above and to the left of it`, lines: uses([name]), variables: [name, source.name] });
    }
  }

  // node numbers handed out by a container: a cell set from those is a mark, not a table
  const handed: Set<string> = new Set([...code.matchAll(/\b(\w+)\s*=\s*\w+\s*\.\s*(?:front|top|back)\s*\(\s*\)\s*;/g)].map((m) => m[1]));
  for (const m of code.matchAll(/\bauto\s*&?\s*\[([^\]]*)\]\s*=\s*\w+\s*\.\s*(?:front|top|back)\s*\(/g)) m[1].split(",").forEach((v) => handed.add(v.trim()));
  for (const m of code.matchAll(/\b(\w+)\s*=\s*\w+\s*\[\s*(\w+)\s*\+\+\s*\]\s*;/g)) if (new RegExp(`\\bwhile\\s*\\(\\s*${m[2]}\\s*(<|!=)`).test(code)) handed.add(m[1]);
  // `r = cell / n, c = cell % n` name the same node
  for (const m of code.matchAll(/\b(\w+)\s*=\s*(\w+)\s*[/%]\s*\w+/g)) if (handed.has(m[2])) handed.add(m[1]);
  for (const m of code.matchAll(/\b(\w+)\s*=\s*\w+\s*\.\s*(?:front|top|back)\s*\(\s*\)\s*,\s*(\w+)\s*=\s*\1\s*[/%]\s*\w+\s*,\s*(\w+)\s*=\s*\1\s*[/%]/g)) handed.add(m[2]).add(m[3]);
  // dynamic programming: a table filled from its own other cells
  if (!sorted && !found.some((f) => f.id === "prefix-sum")) {
    for (const name of names) {
      const first = states(name)[0];
      if ((first.kind !== "seq" && first.kind !== "matrix") || [...costs, ...gridCosts].includes(name) && (settled || holds("queue") || found.some((f) => f.id === "bellman-ford"))) continue;
      if (found.some((f) => ["floyd-warshall", "segment-tree", "low-link"].includes(f.id) && f.variables.includes(name))) continue;
      const bits = states(name).every((s) => (numbers(s) ?? gridNumbers(s) ?? (s.kind === "matrix" ? s.rows.flat() : [])).every((v) => Number(v) === 0 || Number(v) === 1)) && !(first.kind === "matrix" && recursive);
      const rows = [...code.matchAll(new RegExp(`\\b(\\w+)\\s*=\\s*(?:std\\s*::\\s*)?(?:move\\s*\\(\\s*)?${name}\\s*\\)?\\s*;|\\bswap\\s*\\(\\s*(\\w+)\\s*,\\s*${name}\\s*\\)|\\bswap\\s*\\(\\s*${name}\\s*,\\s*(\\w+)\\s*\\)|\\b(\\w+)\\s*\\.\\s*swap\\s*\\(\\s*${name}\\s*\\)`, "g"))]
        .map((m) => m[1] ?? m[2] ?? m[3] ?? m[4]).filter((r) => r !== name && names.includes(r));
      const update = new RegExp(`\\b${name}\\s*((?:\\[[^\\]]*\\])+)\\s*(\\+=|-=|=(?!=))([^;]*;?)`, "g");
      const writers = lines.flatMap((l, i) => [...l.matchAll(update)].map((m) => {
        const reads = [...m[3].matchAll(new RegExp(`\\b${name}\\s*((?:\\[[^\\]]*\\])+)`, "g"))].map((r) => r[1].replace(/\s/g, ""));
        // or from the row before, kept in a list of its own that this one then replaces
        // (a cell made of both its neighbours is only being smoothed)
        const around = !/\b(min|max)\b/.test(m[3]) && [/\[\s*\w+\s*-/, /\[\s*\w+\s*\+/].every((side) => side.test(m[3]));
        if (rows.some((r) => new RegExp(`\\b${r}\\s*\\[`).test(m[3])) && !bits && !around && (/^[+-]=/.test(m[2]) || /[+*]|\b(min|max)\b/.test(m[3].replace(/\[[^\]]*\]/g, "")))) return [i + 1];
        const target = m[1].replace(/\s/g, "");
        // the place comes from the end of a container: one value is changed, no table filled
        if (/\.(back|top|front)\(/.test(target) && !/\b(min|max)\b/.test(m[3])) return [];
        const combines = m[2] !== "=" || /[+\-*|&]|\b(min|max)\b/.test(m[3].replace(/\[[^\]]*\]/g, ""));
        if (!/\b(min|max)\b/.test(m[3]) && reads.some((r) => handed.has(r.match(/\w+/)?.[0] ?? ""))) return [];
        // yes or no: `if (ok[j] && ...) ok[i] = true`
        const asked = bits && /^\s*(true|1)\s*;/.test(m[3]) && `${lines[i - 1] ?? ""} ${l.slice(0, m.index)}`.match(new RegExp(`\\bif\\b.*[^!\\w]${name}\\s*((?:\\[[^\\]]*\\])+)\\s*(&&|\\))`));
        if (asked && asked[1].replace(/\s/g, "") !== target && !holds("queue") && !holds("stack")) return [i];
        // the best is worked out in a variable first: `q = max(q, p + r[n - c]); r[n] = q;`
        const through = m[2] === "=" && m[3].match(/^\s*(\w+)\s*;/)?.[1];
        const worked: number[] = [];
        const held = new Set<string>();
        for (let grew = !!through && !/^\d/.test(through); grew;) {
          grew = false;
          lines.forEach((k, j) => {
            for (const [whole, to, value] of k.matchAll(/\b(\w+)\s*(?:=(?!=)|[+*]=)([^;]*)/g)) {
              const cells = new RegExp(`\\b${name}\\s*\\[`).test(value) && (/\b(min|max)\b|[+*]/.test(value.replace(/\[[^\]]*\]/g, "")) || /[+*]=/.test(whole));
              if (held.has(to) || !(cells || [...held].some((h) => new RegExp(`^\\s*${h}\\s*$|\\b(min|max)\\b[^;]*\\b${h}\\b`).test(value)))) continue;
              held.add(to);
              worked.push(j + 1);
              grew = true;
            }
          });
        }
        if (through && !held.has(through)) worked.length = 0;
        if (worked.length && !["queue", "stack", "heap"].some(holds)) return [...worked, i + 1];
        // the cells were read into variables: `up = g[r - 1][c]; g[r][c] += min(up, left);`
        const parts = /[+*]/.test(m[3]) ? m[3].replace(/\[[^\]]*\]/g, "").match(/\b[A-Za-z_]\w*\b/g) ?? [] : [];
        if (!bits && parts.some((v) => rows.some((r) => new RegExp(`\\b${v}\\s*=(?!=)[^;]*\\b(?:min|max)\\s*\\([^;]*\\b${r}\\s*\\[`).test(code)))) return [i + 1];
        const chosen = m[3].match(/\b(?:min|max)\s*\(([^;]*)\)/)?.[1].match(/\b[A-Za-z_]\w*\b/g) ?? [];
        if (chosen.some((v) => new RegExp(`\\b${v}\\s*=(?!=)[^;]*\\b${name}\\s*\\[`).test(code))) return [i + 1];
        return reads.some((r) => r !== target) && combines ? [i + 1] : [];
      }).find((at) => at.length) ?? []);
      // a loop on one line is one step, however often it goes round
      const runs = shots.reduce((sum, s) => sum + (!writers.includes(s.line) ? 0 : /\bfor\s*\(/.test(lines[s.line - 1]) ? 3 : 1), 0);
      // so is the whole table, if the loop that fills it has no other line
      if (runs >= 3 && states(name).length >= (writers.some((l) => /\bfor\s*\(/.test(lines[l - 1])) ? 2 : 3)) {
        add({ id: "dp", name: "Dynamic programming", why: `\`${name}\` is filled using its own earlier cells`, lines: writers, variables: [name] });
      }
    }
  }

  // nodes marked as visited, one by one
  const visits = names.some((n) => {
    const all = distinct(states(n).flatMap((s) => (numbers(s) ? [numbers(s)!] : [])));
    return all.length >= 3 && all.every((a) => a.every((v) => v === 0 || v === 1)) && all.some((a) => a.every((v) => v === 0));
  });
  const linked = names.some((n) => {
    const s = states(n).at(-1);
    const lists = s?.kind === "map" ? s.pairs.map((p) => ({ key: String(p.key), to: String(p.value) })) : [];
    return lists.length >= 3 && lists.every(({ to }) => /^[[{]/.test(to)) && lists.filter(({ key }) => lists.some(({ to }) => (to.match(/[\w-]+/g) ?? []).some((w) => w === key))).length >= 2;
  });
  // rows of letters, changed one cell at a time
  const letters = names.some((n) => {
    const all = states(n).flatMap((s) => (s.kind === "seq" && !s.as && s.items.length >= 2 && s.items.every((v) => typeof v === "string" && v.length >= 2 && v.length === String(s.items[0]).length) ? [s.items.join("")] : []));
    return all.length >= 3 && new RegExp(`\\b${n}\\s*\\[[^\\]]*\\]\\s*\\[`).test(code) && all.every((a, k) => k === 0 || (a.length === all[k - 1].length && [...a].filter((v, i) => v !== all[k - 1][i]).length === 1));
  });
  const overGraph = hasGrid || linked || letters || nodeCosts(shots, names, orMinusOne).length > 0 || hasTree || visits || costs.length > 0 || names.some((n) => /^(g|graph|adj\w*)$/i.test(n));
  /** In at the back, out at the front: a queue, whatever its type. */
  const queues = (name: string) => {
    const lists = distinct(states(name).flatMap((s) => (s.kind === "seq" ? [s.items] : [])));
    let [added, taken] = [0, 0];
    for (let k = 1; k < lists.length; k++) {
      const [a, b] = [lists[k - 1], lists[k]];
      if (b.length > a.length && same(b.slice(0, a.length), a)) added++;
      else if (b.length === a.length - 1 && same(b, a.slice(1))) taken++;
      else return false;
    }
    return added >= 2 && taken >= 2;
  };

  /** Is what joins this queue remembered in a map or set for good, or struck off a list? */
  const remembered = (name: string) => {
    const words = (v: unknown) => String(v).match(/[\w-]+/g) ?? [];
    const lists = distinct(states(name).flatMap((s) => (s.kind === "seq" ? [s.items] : [])));
    const left = lists.findIndex((l, k) => k > 0 && l.length < lists[k - 1].length);
    const joined = lists.flatMap((l, k) => (k > left && left > 0 && l.length > lists[k - 1].length ? [l.at(-1)!] : []));
    if (joined.length < 2) return false;
    return names.some((n) => {
      const keys = states(n).flatMap((s) => (s.kind === "set" ? [s.items.map(String)] : s.kind === "map" ? [s.pairs.map((p) => String(p.key))] : []));
      if (keys.length < 3) return false;
      const sizes = keys.map((k) => k.length);
      const gone = keys.flatMap((k, i) => (i ? keys[i - 1].filter((v) => !k.includes(v)) : []));
      const held = rising(sizes) ? keys.at(-1)! : falling(sizes) ? gone : [];
      return joined.every((v) => held.includes(String(v)) || words(v).some((w) => held.includes(w)) ||
        // a place, and after it how far away it is
        held.some((h) => words(h).length > 1 && words(h).every((w, i) => w === words(v)[i])));
    });
  };
  /** What is taken out puts its own children, or its two sides, back in. */
  const spreads = (name: string) => {
    const node = code.match(new RegExp(`\\b(\\w+)\\s*=\\s*(?:std\\s*::\\s*)?(?:move\\s*\\(\\s*)?${name}\\s*\\.\\s*(?:front|top|back)\\s*\\(`))?.[1];
    if (!node) return false;
    const put = (v: string) => `\\b${name}\\s*\\.\\s*(?:push|emplace)(?:_back)?\\s*\\(\\s*[^;]{0,12}?\\b${v}`;
    const sides = new Set([...code.matchAll(new RegExp(put(`${node}\\s*(?:->|\\.)\\s*(\\w+)`), "g"))].map((m) => m[1]));
    const child = code.match(new RegExp(`\\bfor\\s*\\([^;:()]*\\b(\\w+)\\s*:\\s*${node}\\s*(?:->|\\.)\\s*\\w+\\s*\\)`))?.[1];
    return sides.size >= 2 || (!!child && new RegExp(put(`${child}\\b`)).test(code));
  };
  // one layer after the other: what was found from this one replaces it
  for (const m of code.matchAll(/\b(\w+)\s*=\s*(?:std\s*::\s*)?(?:move\s*\(\s*)?(\w+)\s*\)?\s*;|\b(\w+)\s*\.\s*swap\s*\(\s*(\w+)\s*\)|\bswap\s*\(\s*(\w+)\s*,\s*(\w+)\s*\)/g)) {
    const pair = [m[1] ?? m[3] ?? m[5], m[2] ?? m[4] ?? m[6]];
    const [layer, next] = new RegExp(`\\b${pair[1]}\\s*\\.\\s*(push|emplace|insert)`).test(code) ? pair : [pair[1], pair[0]];
    const grows = linesWith(new RegExp(`\\b${next}\\s*\\.\\s*(push_back|emplace_back|push|insert)\\b`));
    const walked = linesWith(new RegExp(`:\\s*${layer}\\s*\\)|\\b${layer}\\s*(\\[|\\.\\s*(front|pop))`));
    if (!grows.length || !walked.length || layer === next) continue;
    const layers = distinct(states(layer).flatMap((s) => (s.kind === "seq" && s.items.length ? [s.items.map(String)] : [])))
      .filter((l, k, every) => !(every[k + 1]?.length > l.length && same(every[k + 1].slice(0, l.length), l))); // still being filled
    const all = layers.flat();
    const marked = names.some((n) => n !== layer && n !== next && states(n).some((s) => (s.kind === "set" && all.every((v) => s.items.map(String).includes(v))) || (s.kind === "map" && all.every((v) => s.pairs.map((p) => String(p.key)).includes(v)))));
    // or each place of a later layer was changed on the grid when it was found
    const struck = names.some((n) => {
      const [a, b] = [states(n)[0], states(n).at(-1)];
      const cell = (s: Shape | undefined, r: number, c: number) => (s?.kind === "matrix" ? s.rows[r]?.[c] : s?.kind === "seq" && typeof s.items[r] === "string" ? String(s.items[r])[c] : undefined);
      return layers.slice(1).flat().every((v) => {
        let [r, c] = v.match(/\d+/g)?.map(Number) ?? [];
        // one number may stand for both: row * width + column
        const wide = c === undefined ? (a?.kind === "matrix" ? a.rows[0]?.length : a?.kind === "seq" && typeof a.items[0] === "string" ? a.items[0].length : 0) : 0;
        if (wide) [r, c] = [Math.floor(r / wide), r % wide];
        return cell(a, r, c) !== undefined && cell(a, r, c) !== cell(b, r, c);
      });
    });
    // no node is in two layers
    const everyone = all.length >= 5 && [...all].map(Number).sort((a, b) => a - b).every((v, k) => v === k); // each of 0..n-1, once
    if (layers.length >= 3 && all.length >= 4 && new Set(all).size === all.length && (hasTree || visits || marked || struck || everyone)) {
      add({ id: "bfs", name: "Breadth-first search", why: `\`${layer}\` is one layer of nodes; those found from it are the next`, lines: [...new Set([...walked, ...grows])], variables: [layer, next] });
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
      // nodes on a stack can happen to be in order: with visits it is a traversal
      if (first.as === "stack" && !visits && !hasTree && grew >= 3 && shrank >= 2 && !areBrackets(lists.flat())) {
        const through = [undefined, ...names.map((n) => sequence(states(n)[0])).filter((a) => a?.every((v) => typeof v === "number"))];
        // a pair may keep the place next to the value
        const part = (v: Item, k: number) => {
          const letter = typeof v === "string" ? v.match(/^'?(.)'?$/)?.[1] : undefined;
          return typeof v === "number" ? (k ? NaN : v) : letter ? (k ? NaN : letter.charCodeAt(0)) : Number(String(v).match(/-?\d+/g)?.[k] ?? NaN);
        };
        const inOrder = (values: Item[] | undefined, k: number, down = false) => {
          const keys = lists.map((l) => l.map((v) => (values ? Number(values[part(v, k)]) : part(v, k))));
          // one direction for the whole run; places alone always rise, so they show nothing
          return keys.every((l) => l.every((v) => !Number.isNaN(v))) && ((!down && keys.every(rising)) || keys.every(falling));
        };
        const pairs = lists.some((l) => l.some((v) => !Number.isNaN(part(v, 1))));
        const ordered = pairs ? (inOrder(undefined, 0) && inOrder(undefined, 1)) || inOrder(undefined, 0, true) || inOrder(undefined, 1, true) : through.some((values) => inOrder(values, 0));
        // the top decides what goes: it is compared with the value that comes next
        const top = [`${name}\\s*\\.\\s*(?:top|back)\\b`, `${name}\\s*\\[`, ...[...code.matchAll(new RegExp(`\\b(\\w+)\\s*=\\s*${name}\\s*(?:\\.\\s*(?:top|back)\\b|\\[)`, "g"))].map((m) => `${m[1]}\\b`)].join("|");
        const compares = lines.some((l) => /\b(while|if|for)\b/.test(l) && new RegExp(`\\b(?:${top})`).test(l) && /[<>]/.test(l.replace(/->|<<|>>|\bsize\s*\(\s*\)\s*[<>]=?/g, "")));
        if (ordered && compares && lists.some((l) => l.length > 1)) {
          add({ id: "monotonic-stack", name: "Monotonic stack", why: `\`${name}\` stays in order: larger or smaller values are popped before a push`, lines: uses([name]), variables: [name] });
        }
      }
      if (first.as === "heap" && !settled) {
        const sizes = lists.map((l) => l.length);
        const top = Math.max(...sizes);
        const pops = sizes.flatMap((s, i) => (i > 0 && s < sizes[i - 1] ? [sizes[i - 1]] : []));
        if (top >= 3 && pops.length >= 2 && pops.every((from) => from === top)) {
          add({ id: "top-k", name: "Top-K with a heap", why: `\`${name}\` is cut back to ${top - 1} items after each push`, lines: uses([name]), variables: [name] });
        }
      }
      if (first.as === "heap" && !settled) {
        const sizes = lists.map((l) => l.length);
        const full = Math.max(...sizes);
        const swapped = sizes.filter((s, i) => (i > 1 && s === full && sizes[i - 1] === full - 1 && sizes[i - 2] === full) ||
          (i > 0 && s === full && sizes[i - 1] === full)).length; // out and in on one line
        const limit = new RegExp(`\\b${name}\\s*\\.\\s*size\\s*\\(\\s*\\)\\s*(<|==|>=)\\s*\\w+`).test(code);
        const better = linesWith(new RegExp(`\\bif\\b.*(${name}\\s*\\.\\s*top\\s*\\(\\s*\\)[\\w.]*\\s*[<>]|[<>]=?\\s*${name}\\s*\\.\\s*top\\b)`));
        if (full >= 2 && swapped >= 1 && limit && better.length) {
          add({ id: "top-k", name: "Top-K with a heap", why: `\`${name}\` holds the best ${full} so far; a better value takes the place of its top`, lines: uses([name]), variables: [name] });
        }
      }
      if (first.as === "stack" && grew >= 2 && shrank >= 2 && (hasGrid || hasTree || visits || letters || spreads(name)) && !found.some((f) => f.id === "monotonic-stack")) {
        add({ id: "dfs", name: "Depth-first search", why: `\`${name}\` hands out the position found last, so one path is followed to its end first`, lines: uses([name]), variables: [name] });
      }
      if ((first.as === "queue" || (first.as === "deque" && queues(name))) && grew >= 2 && shrank >= 2 && (overGraph || remembered(name) || spreads(name))) {
        add({ id: "bfs", name: "Breadth-first search", why: `\`${name}\` hands out positions in the order they were found`, lines: uses([name]), variables: [name] });
      }
    }
    if (first.kind === "seq" && first.as !== "queue" && overGraph && queues(name) && linesWith(new RegExp(`\\b${name}\\s*\\.\\s*(pop_front\\s*\\(|erase\\s*\\(\\s*${name}\\s*\\.\\s*begin)`)).length) {
      add({ id: "bfs", name: "Breadth-first search", why: `\`${name}\` hands out positions in the order they were found`, lines: uses([name]), variables: [name] });
    }
    if (first.kind === "map" || first.kind === "set") {
      const sizes: number[] = [];
      let counted = 0;
      // a mark such as `state[x] = 2` is no count
      let counting = first.kind === "map" && !new RegExp(`\\b${name}\\s*\\[[^\\]]*\\]\\s*=\\s*[2-9]\\s*;`).test(code);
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
      // putting it in also tells whether it was there
      const asked = linesWith(new RegExp(`\\b${name}\\s*\\.\\s*(count|find|contains)\\s*\\(|\\b${name}\\s*\\.\\s*(insert|emplace|try_emplace)\\s*\\([^;]*\\)\\s*\\.\\s*second\\b|=\\s*${name}\\s*\\.\\s*(insert|emplace|try_emplace)\\s*\\(`));
      // a loop written on one line is one step, so counting by one is never
      // seen; then the line that does it is the evidence, once it has run
      const bumps = first.kind === "map"
        ? linesWith(new RegExp(`(\\+\\+|--)\\s*${name}\\s*\\[|\\b${name}\\s*\\[(?:[^\\[\\]]|\\[[^\\]]*\\])*\\]\\s*(\\+\\+|--|[+-]=\\s*1\\b)`))
        : [];
      // yes and no are not counts, and one key raised once is not counting
      const reached = all.some((s) => s.kind === "map" && s.pairs.reduce((sum, p) => sum + Number(p.value), 0) >= 3) &&
        (bumps.length > 0 || all.some((s) => s.kind === "map" && s.pairs.some((p) => Number(p.value) > 1)));
      const bumped = shots.some((s) => bumps.includes(s.line));
      if (reached && (bumped || (counting && counted >= 1 && sizes.length >= 3))) {
        add({ id: "frequency", name: "Frequency counting", why: `\`${name}\` counts how often each key appears`, lines: uses([name]), variables: [name] });
      } else if (asked.length && (rising(sizes) || (first.kind === "set" && falling(sizes) && sizes[0] >= 3)) && Math.max(...sizes) >= 1) {
        add({ id: "hash-lookup", name: first.kind === "set" ? "Hash set lookup" : "Hash map lookup", why: sizes.length > 1 && sizes[0] < sizes.at(-1)! ? `\`${name}\` remembers what was seen and is asked before going on` : `\`${name}\` is asked for a key directly, without a search`, lines: asked, variables: [name] });
      }
    }
  }

  // a set is in order, so cutting off its first or last keeps the best few
  for (const name of names) {
    const cut = code.match(new RegExp(`\\b${name}\\s*\\.\\s*size\\s*\\(\\s*\\)\\s*>=?\\s*[^)&|]+\\)\\s*\\{?\\s*${name}\\s*\\.\\s*erase\\s*\\(\\s*(?:${name}\\s*\\.\\s*begin|--\\s*${name}\\s*\\.\\s*end|(?:std\\s*::\\s*)?prev\\s*\\(\\s*${name}\\s*\\.\\s*end)\\s*\\(`));
    const sizes = states(name).flatMap((s) => (s.kind === "set" ? [s.items.length] : []));
    const at = linesWith(new RegExp(`\\b${name}\\s*\\.\\s*(insert|emplace|erase)\\s*\\(`));
    if (cut && Math.max(0, ...sizes) >= 2 && stops(lines, shots, at) >= 4 && !/\bunordered_(multi)?set\b/.test(code)) {
      add({ id: "top-k", name: "Top-K with an ordered set", why: `\`${name}\` is in order and is cut back at one end after each value, so only the best stay`, lines: at, variables: [name] });
    }
  }
  // the same tally as a list of pairs, searched by hand
  for (const name of names) {
    const all = distinct(states(name).flatMap((s) => (s.kind === "seq" && !s.as ? [s.items.map((v) => String(v).match(/^\((.+), (\d+)\)$/)?.slice(1) ?? [])] : [])));
    const last = all.at(-1);
    if (!last || all.length < 4 || !last.every((p) => p.length === 2) || new Set(last.map(([k]) => k)).size < last.length) continue;
    const at = linesWith(/(->|\.)\s*\w+\s*(\+\+|\+=\s*1\b)|\+\+\s*\w+[^;=]*(->|\.)\s*\w+/);
    const byOne = all.every((now, k) => k === 0 || (now.every(([key, n], i) => { const old = all[k - 1][i]; return old ? old[0] === key && [0, 1].includes(Number(n) - Number(old[1])) : Number(n) <= 1; }) && now.length >= all[k - 1].length));
    if (byOne && at.length && last.some(([, n]) => Number(n) >= 2)) {
      add({ id: "frequency", name: "Frequency counting", why: `\`${name}\` lists each value with how often it appeared`, lines: at, variables: [name] });
    }
  }
  // things that share a key are put in one list
  for (const name of names) {
    const s = states(name).at(-1);
    const put = linesWith(new RegExp(`\\b${name}\\s*\\[(?:[^\\[\\]]|\\[[^\\]]*\\])*\\]\\s*\\.\\s*(push_back|emplace_back|insert)\\s*\\(`));
    const lists: string[][] = s?.kind === "map" ? s.pairs.map((p) => String(p.value).match(/[\w-]+/g) ?? []) : [];
    const made = lists.length >= 2 && lists.some((l) => l.length >= 2) && !linked && !hasGrid;
    // a graph lists nodes, and nodes are keys as well
    const apart = s?.kind === "map" && !s.pairs.some((p) => lists.some((l) => l.includes(String(p.key))));
    if (made && apart && shots.filter((x) => put.includes(x.line)).length >= 3) {
      add({ id: "hash-lookup", name: "Grouping in a hash map", why: `all that share a key go to the same list in \`${name}\``, lines: put, variables: [name] });
    }
  }

  // ── recursion ─────────────────────────────────────────────────────────────
  if (recursive && !sorted && !found.some((f) => f.id === "low-link")) {
    // what is taken goes on as bits in an argument, so nothing has to be undone
    for (const m of code.matchAll(new RegExp(`\\b(?:${own.join("|") || "$^"})\\s*\\([^;]*?\\b(\\w+)\\s*\\|\\s*[(\\w][^;]*;`, "g"))) {
      const at = linesWith(new RegExp(`\\b(?:${own.join("|")})\\s*\\([^;]*\\b${m[1]}\\s*\\|(?!\\|)`));
      const asked = new RegExp(`\\b${m[1]}\\b[^;|&]*(\\|[^;&|]*)*\\)?\\s*&(?!&)|&\\s*${m[1]}\\b|~\\s*\\(?[^;]*\\b${m[1]}\\b|\\b${m[1]}\\s*>>`).test(code.replace(m[0], ""));
      if (asked && /\b(for|while)\b/.test(code) && shots.filter((s) => at.includes(s.line)).length >= 3 && !names.some((n) => ["map", "matrix"].includes(states(n)[0].kind))) {
        add({ id: "backtracking", name: "Backtracking", why: `each choice still free is tried, and \`${m[1]}\` tells the next call what is taken`, lines: at, variables: [m[1]] });
      }
    }
    // each call gets a longer copy: several may end before the next step is seen
    const longerCopies = (name: string) => new RegExp(`[(,]\\s*${name}\\s*\\+(?!\\+|\\s*\\d)`).test(code) && !hasTree && states(name).every((s) => sequence(s) || s.kind === "text" || (s.kind === "scalar" && typeof s.value === "string"));
    // a cell is filled, the rest is tried, and the cell is emptied again
    const sets = [...code.matchAll(/\b(\w+)\s*((?:\[[^\]]*\]\s*)+)=(?!=)\s*([^;]+);/g)].map((m) => ({ name: m[1], cell: m[2].replace(/\s/g, ""), value: m[3], from: m.index, to: m.index + m[0].length }));
    for (const put of sets) {
      const undo = sets.find((s) => s.from > put.to && s.name === put.name && s.cell === put.cell && /^(\w+|'.*')$/.test(s.value.trim()) && s.value !== put.value);
      const between = undo ? code.slice(put.to, undo.from) : "";
      const at = linesWith(new RegExp(`\\b${put.name}\\s*(\\[[^\\]]*\\]\\s*)+=(?!=)`));
      // a mark on one node while its neighbours are visited is not a choice
      const choice = put.cell.split("[").length > 2 || !/\bfor\b/.test(between);
      if (own.some((fn) => new RegExp(`\\b${fn}\\s*\\(`).test(between)) && !/^\}/m.test(between) && choice && states(put.name).length >= 4 && shots.filter((s) => at.includes(s.line)).length >= 3) {
        add({ id: "backtracking", name: "Backtracking", why: `a cell of \`${put.name}\` is set, the rest is tried, and the cell is set back`, lines: at, variables: [put.name] });
      }
    }
    // or something is added to a cell, the rest is tried, and it is taken off again
    for (const m of code.matchAll(/\b(\w+)\s*(\[[^;=]*\])\s*\+=\s*([^;]+);/g)) {
      const cell = `${m[1]}${m[2]}`.replace(/\s/g, "");
      const after = code.slice(m.index + m[0].length);
      const undo = [...after.matchAll(new RegExp(`\\b${m[1]}\\s*(\\[[^;=]*\\])\\s*-=\\s*([^;]+);`, "g"))].find((u) => `${m[1]}${u[1]}`.replace(/\s/g, "") === cell && u[2].replace(/\s/g, "") === m[3].replace(/\s/g, ""));
      const between = undo ? after.slice(0, undo.index) : "";
      const at = linesWith(new RegExp(`\\b${m[1]}\\s*\\[[^;=]*\\]\\s*[-+]=`));
      if (own.some((fn) => new RegExp(`\\b${fn}\\s*\\(`).test(between)) && !/^\}/m.test(between) && shots.filter((s) => at.includes(s.line)).length >= 3) {
        add({ id: "backtracking", name: "Backtracking", why: `a cell of \`${m[1]}\` takes the next value, the rest is tried, and the value is taken off again`, lines: at, variables: [m[1]] });
      }
    }
    // or a thing is marked as taken, the rest is tried, and the mark is taken off
    for (const m of code.matchAll(/\b(\w+(?:\s*\[[^\]]*\])?)\s*(?:\.|->)\s*(\w+)\s*=\s*(true|false|1|0)\s*;/g)) {
      const cell = m[1].replace(/[[\]]/g, "\\$&");
      const after = code.slice(m.index + m[0].length);
      const undo = after.match(new RegExp(`\\b${cell}\\s*(?:\\.|->)\\s*${m[2]}\\s*=\\s*(true|false|1|0)\\s*;`));
      const between = undo ? after.slice(0, undo.index) : "";
      const at = linesWith(new RegExp(`\\b${cell}\\s*(?:\\.|->)\\s*${m[2]}\\s*=(?!=)`));
      // a mark on one node while its neighbours are visited is not a choice
      if (undo && undo[1] !== m[3] && !/\bfor\b|^\}/m.test(between) && own.some((fn) => new RegExp(`\\b${fn}\\s*\\(`).test(between)) && stops(lines, shots, at) >= 3) {
        add({ id: "backtracking", name: "Backtracking", why: `\`${m[1]}\` is taken, the rest is tried, and it is given back`, lines: at, variables: [] });
      }
    }
    // a loop on one line is stepped into only once: then the line is the evidence
    const tries = hasTree ? [] : linesWith(new RegExp(`\\bfor\\b.*\\b(?:${own.join("|") || "$^"})\\s*\\([^;]*[(,]\\s*(\\w+)\\s*\\+\\s*(?!\\d)\\w`));
    const grown = tries.length ? lines[tries[0] - 1].match(/.*[(,]\s*(\w+)\s*\+\s*(?!\d)\w/)?.[1] : undefined;
    if (grown && names.includes(grown) && states(grown).length >= 3 && longerCopies(grown) && shots.filter((s) => tries.includes(s.line)).length >= 2) {
      add({ id: "backtracking", name: "Backtracking", why: `each call gets a copy of \`${grown}\` with one more choice, for every choice there is`, lines: tries, variables: [grown] });
    }
    for (const name of names) {
      // the links of a node: each call is at another node, so they only seem to change
      if (shots.some((s) => Object.values(s.nodes).some((n) => n.links.some(([f]) => f === name || f.startsWith(`${name}[`))))) continue;
      // changed on the way in and changed back on the way out
      const open: Shape[] = [];
      let undone = 0;
      let done = 0;
      for (const { vars } of shots) {
        const s = vars.get(name);
        if (!s || !["seq", "matrix", "text", "set"].includes(s.kind) && typeof (s as { value?: unknown }).value !== "string") continue;
        if (same(s, open.at(-1))) continue;
        // the last letter may be exchanged before it goes: then an older state comes back
        const back = longerCopies(name) || new RegExp(`\\b${name}\\s*\\.\\s*back\\s*\\(\\s*\\)\\s*=(?!=)[^}]*\\b${name}\\s*\\.\\s*pop_back`).test(code) ? open.findLastIndex((o) => same(o, s)) : open.length > 1 && same(s, open.at(-2)) ? open.length - 2 : -1;
        if (back >= 0) { open.length = back + 1; undone++; } else { open.push(s); done++; }
      }
      // `on[u] = true` for the node the call is about: a mark, not a choice
      const about = code.match(new RegExp(`\\b(\\w+)\\s*\\([^(){};]*\\b(\\w+)\\s*(?:,[^(){};]*)?\\)\\s*(?:const\\s*)?\\{[^{}]*?\\b${name}\\s*\\[\\s*\\2\\s*\\]\\s*=(?!=)`));
      if (about && shots.some(({ fns }) => fns.some((f) => f.replace(/\(.*/, "").split("::").at(-1) === about[1])) && states(name).every((s) => numbers(s)?.every((v) => Number(v) === 0 || Number(v) === 1))) continue;
      const writes = linesWith(new RegExp(`\\b${name}\\s*(\\[[^\\]]*\\]\\s*)*([-+^|&]?=[^=]|\\.\\s*(push_back|pop_back|emplace_back|insert|erase)\\b)|\\bswap\\s*\\(\\s*${name}\\s*\\[`));
      const longer = hasTree ? [] : linesWith(new RegExp(`[(,]\\s*${name}\\s*\\+(?!\\+|\\s*\\d)`));
      if (undone >= 3 && done >= 3 && (writes.length >= 2 || longer.length || writes.some((l) => /\bpush_back\b.*\bpop_back\b/.test(lines[l - 1])))) {
        add({ id: "backtracking", name: "Backtracking", why: `\`${name}\` is extended, explored, then undone`, lines: [...new Set([...writes, ...longer])], variables: [name] });
      }
    }
  }

  if (recursive && (hasGrid || hasTree || linked || letters) && !found.some((f) => f.id === "sorting" || (f.id === "backtracking" && !hasTree))) {
    add({ id: "dfs", name: "Depth-first search", why: `the function calls itself across a ${hasTree ? "tree" : hasGrid ? "grid or graph" : "graph"}`, lines: [], variables: [] });
  }
  // one call for each side of a cell
  for (const fn of recursive && !found.some((f) => f.id === "backtracking") ? own : []) {
    const calls = [...code.matchAll(new RegExp(`\\b${fn}\\s*\\(([^(){};]*)\\)`, "g"))].map((m) => m[1].replace(/\s/g, ""));
    const sides = new Set(calls.flatMap((c) => c.match(/\b[a-z]\w*[-+]1\b/gi) ?? []));
    const pairs = [...sides].filter((v) => v.includes("+") && sides.has(v.replace("+", "-")));
    if (pairs.length === 2 && calls.filter((c) => pairs.some((v) => c.includes(v) || c.includes(v.replace("+", "-")))).length >= 4) {
      add({ id: "dfs", name: "Depth-first search", why: `\`${fn}\` calls itself for the four cells around`, lines: linesWith(new RegExp(`\\b${fn}\\s*\\([^;]*[-+]\\s*1`)), variables: [] });
    }
  }
  // one call for each child of a node, or for each of its sides
  for (const fn of recursive && !sorted && !found.some((f) => ["backtracking", "low-link"].includes(f.id)) ? own : []) {
    const params = (code.match(new RegExp(`\\b${fn}\\s*\\(([^(){};]*)\\)\\s*(?:const\\s*)?(?:->\\s*[\\w:<>]+\\s*)?\\{`)) ?? code.match(new RegExp(`\\b${fn}\\s*=\\s*\\[[^\\]]*\\]\\s*\\(([^(){};]*)\\)`)))?.[1].split(",").flatMap((p) => p.match(/(\w+)\s*$/)?.[1] ?? []) ?? [];
    const at = linesWith(new RegExp(`\\b${fn}\\s*\\(`));
    if (!params.length || stops(lines, shots, at) < 3) continue;
    const p = `\\b(?:${params.join("|")})`;
    const kids = [...code.matchAll(new RegExp(`\\bfor\\s*\\([^;:()]*?(?:\\b(\\w+)|\\[([^\\]]*)\\])\\s*:(?!:)\\s*(?:${p}\\s*(?:\\.|->)\\s*\\w+|\\w+\\s*(?:\\[\\s*${p}\\s*\\]|\\.\\s*at\\s*\\(\\s*${p}\\s*\\)))\\s*\\)`, "g"))]
      .some((m) => (m[1] ?? m[2]).split(",").some((v) => new RegExp(`\\b${fn}\\s*\\([^;]*\\b${v.trim()}\\b`).test(code.slice(m.index + m[0].length))));
    const sides = new Set([...code.matchAll(new RegExp(`\\b${fn}\\s*\\(\\s*(?:\\*\\s*)?${p}\\s*(?:\\.|->)\\s*(\\w+)`, "g"))].map((m) => m[1]));
    if (kids || sides.size >= 2) {
      add({ id: "dfs", name: "Depth-first search", why: `\`${fn}\` calls itself for ${kids ? "each child" : "each side"} of the node it is at`, lines: at, variables: [] });
    }
  }
  // ── linked structures ─────────────────────────────────────────────────────
  // the one link a node has, whatever it is called
  const linkNames = new Set(shots.flatMap((s) => Object.values(s.nodes).flatMap((n) => (n.tree ? [] : n.links.map(([f]) => f)))));
  const onward = linkNames.size === 1 ? [...linkNames][0] : "next";
  const edges = (nodes: Record<string, TraceNode>) =>
    Object.entries(nodes).flatMap(([id, n]) => (n.tree ? [] : n.links.filter(([f]) => f === onward).map(([, to]) => `${id}>${to}`)));
  const withNodes = shots.filter((s) => Object.keys(s.nodes).length);
  if (withNodes.length) {
    // the whole list in one state, and in a later one with every link turned round
    const size = Math.max(...withNodes.map((s) => Object.keys(s.nodes).length));
    const seen = new Set<string>();
    if (hasNodes && withNodes.some((s) => {
      const links = edges(s.nodes);
      if (links.length < 2 || links.length !== size - 1) return false;
      seen.add([...links].sort().join());
      return seen.has(links.map((e) => e.split(">").reverse().join(">")).sort().join());
    })) {
      add({ id: "list-reversal", name: "Linked list reversal", why: `every \`${onward}\` link ends up pointing the other way`, lines: linesWith(new RegExp(`(->|\\.)\\s*${onward}\\s*=[^=]`)), variables: [] });
    }
  }

  // links turned round one after the other, maybe only in a part of the list
  const turn = code.match(/\b(\w+)\s*=\s*(\w+)\s*->\s*(\w+)\s*;\s*\2\s*->\s*\3\s*=\s*(\w+)\s*;\s*\4\s*=\s*\2\s*;\s*\2\s*=\s*\1\s*;/);
  // or each next node is taken out and put in at the front
  const front = code.match(/\b(\w+)\s*=\s*(\w+)\s*->\s*(\w+)\s*;\s*\2\s*->\s*\3\s*=\s*\1\s*->\s*\3\s*;\s*\1\s*->\s*\3\s*=\s*(\w+)\s*->\s*\3\s*;\s*\4\s*->\s*\3\s*=\s*\1\s*;/);
  if (front) {
    const at = linesWith(new RegExp(`\\b(${front[1]}|${front[4]})\\s*->\\s*${front[3]}\\s*=(?!=)`));
    if (shots.filter((s) => at.includes(s.line)).length >= 4) {
      add({ id: "list-reversal", name: "Linked list reversal", why: `each next node \`${front[1]}\` is taken out and put in right after \`${front[4]}\``, lines: at, variables: [front[4], front[1]] });
    }
  }
  if (turn) {
    const at = linesWith(new RegExp(`\\b${turn[2]}\\s*->\\s*${turn[3]}\\s*=(?!=)`));
    if (shots.filter((s) => at.includes(s.line)).length >= 2) {
      add({ id: "list-reversal", name: "Linked list reversal", why: `each node is turned to point at \`${turn[4]}\`, the one before it`, lines: at, variables: [turn[4], turn[2]] });
    }
  }

  // union find: starts as 0..n-1, becomes a forest
  for (const name of names) {
    // in a map each key stands for its place, so names work like numbers
    // and so do the letters of an alphabet
    const letter = (v: Item) => typeof v === "string" && v.length === 1;
    const code0 = (a: Item[]) => (a.length >= 3 && a.every(letter) ? a.map((v) => String(v).charCodeAt(0) - (String(v) >= "a" ? 97 : 65)) : a);
    const all: Item[][] = states(name).flatMap((s) => (s.kind === "seq" && !s.as ? [code0(s.items)] : s.kind === "map" ? [s.pairs.map((p) => s.pairs.findIndex((q) => q.key === p.value))] : []));
    const below = linesWith(new RegExp(`\\b${name}\\s*\\[\\s*(\\w+)\\s*\\]\\s*<\\s*0\\s*\\)?\\s*(?:\\?|return)\\s*\\1\\b`)); // a root holds its size, below 0
    const rooted = below.length > 0 || new RegExp(`\\bwhile\\s*\\(\\s*${name}\\s*\\[\\s*\\w+\\s*\\]\\s*>=\\s*0`).test(code);
    // every item its own root, written as itself or as -1; cells past the last
    // item, and cell 0, may be unused
    const alone = (a: Item[]) => {
      if (a.length >= 3 && a.every((v, i) => v === i || i === 0)) return true;
      const n = a.findIndex((v, i) => v !== (a[1] === -1 ? -1 : i));
      return n >= 3 ? a.slice(n).every((v) => v === 0) : n < 0 && a.length >= 3 && rooted;
    };
    // or an item gets its place in the map when it is first asked for
    const late = states(name)[0]?.kind === "map" && code.match(new RegExp(`\\b${name}\\s*\\[\\s*(\\w+)\\s*\\]\\s*=\\s*\\1\\s*;`));
    if (late && !found.some((f) => f.id === "union-find")) {
      const up = linesWith(new RegExp(`\\b${name}\\s*\\[\\s*(\\w+)\\s*\\]\\s*[!=]=\\s*\\1\\b|\\b${name}\\s*\\[\\s*${name}\\s*\\[|->\\s*second\\s*[!=]=\\s*\\w+\\b|\\w+\\s*\\(\\s*\\w+\\s*->\\s*second\\s*\\)`));
      const ends = all.at(-1)!;
      if (up.length && stops(lines, shots, up) >= 3 && ends.length >= 3 && ends.every((v) => Number(v) >= 0) && ends.some((v, i) => v !== i) && ends.some((v, i) => v === i)) {
        add({ id: "union-find", name: "Union find", why: `each item starts in \`${name}\` as its own parent, then items are joined under one`, lines: up, variables: [name] });
      }
    }
    const start = all.findLastIndex(alone);
    if (start < 0 || found.some((f) => f.id === "sieve" && f.variables.includes(name))) continue;
    const chases = [...below, ...linesWith(new RegExp(`\\b${name}\\s*\\[\\s*${name}\\s*\\[|\\b(\\w+)\\s*=\\s*${name}\\s*\\[\\s*\\1\\s*\\]|\\b${name}\\s*\\[\\s*(\\w+)\\s*\\]\\s*[!=]=\\s*\\2\\b|\\b(\\w+)\\s*[!=]=\\s*${name}\\s*\\[\\s*\\3\\s*\\]|\\b${name}\\s*\\[\\s*(\\w+)\\s*-[^\\]]*\\]\\s*[!=]=\\s*\\4\\b`))];
    const joined = all.slice(start + 1).some((a) => !same(a, all[start]) && a.every((v) => typeof v === "number" && v >= -a.length && v < a.length));
    // roots are looked up between the joins; a path is only read back at the end
    const written = shots.findLastIndex((s, k) => k > 0 && !same(s.vars.get(name), shots[k - 1].vars.get(name)));
    const between = shots.slice(0, written).some((s) => chases.includes(s.line));
    if (chases.length && joined && between) {
      add({ id: "union-find", name: "Union find", why: `\`${name}\` starts as every item on its own, then items are joined under parents`, lines: chases, variables: [name] });
    }
  }

  const printed = output.join(" ").split(/->|[\s,;|[\](){}]+/).filter(Boolean);
  const run: Run = { code, printed, shots, names, states, together, linesWith, recursive, add };
  morePatterns(run);
  techniques(run);
  if (!sorted) spelledOut(run);
  // edges in order of cost, and a cost is paid only when its ends were in two groups
  if (found.some((f) => f.id === "union-find")) {
    for (const m of code.matchAll(/\bfor\s*\(\s*(?:const\s+)?[\w:<>, ]+?[\s&]+(?:\[([^\]]*)\]|(\w+))\s*:\s*(\w+)\s*\)/g)) {
      const parts = m[1]?.split(",").map((p) => p.trim());
      const s = states(m[3]).at(-1);
      const rows = s?.kind === "seq" || s?.kind === "set" ? s.items.map((v) => (String(v).match(/-?\d+(\.\d+)?/g) ?? []).map(Number)) : s?.kind === "map" ? s.pairs.map((p) => [Number(p.key)]) : s?.kind === "matrix" ? s.rows.map((r) => r.map(Number)) : [];
      const body = code.slice(m.index);
      const paid = body.match(/\bif\s*\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\)\s*\{?[^}]*?\w+\s*\+=\s*(\w+)/);
      const cost = paid && (parts ? parts.includes(paid[1]) : paid[1] === m[2]);
      const ordered = rows.length >= 3 && Array.from({ length: Math.min(...rows.map((r) => r.length)) }, (_, k) => rows.map((r) => r[k])).some((column) => rising(column) && new Set(column).size >= 3);
      const at = linesWith(new RegExp(`\\+=\\s*${paid?.[1] ?? "$^"}\\b`));
      if (cost && ordered && /(\b|_)sort\s*\(|\b(multi)?(map|set)\s*</.test(code) && stops(lines, shots, at) >= 1) {
        add({ id: "kruskal", name: "Kruskal's minimum spanning tree", why: `\`${m[3]}\` goes from light to heavy, and an edge is kept when its ends are not joined yet`, lines: [...new Set([...linesWith(new RegExp(`:\\s*${m[3]}\\s*\\)`)), ...at])], variables: [m[3]] });
      }
    }
  }
  const has = (...ids: string[]) => found.filter((f) => ids.includes(f.id)).flatMap((f) => f.variables);
  const tables = has("dp");
  // a more exact name for the same table, or a table that only serves it
  const exact = new Set(has("manacher", "sparse-table", "binary-lifting", "rolling-hash", "topological-sort", "difference-array", "z-function"));
  const said = found.filter((f) => {
    // what is ready may wait on a stack: that is no search
    if (f.id === "dfs" && f.variables.length && !recursive) return !found.some((g) => g.id === "topological-sort");
    // marks of nodes, set while they are walked over
    if (f.id === "hash-lookup" && found.some((g) => ["bfs", "dfs", "topological-sort"].includes(g.id)) && !new RegExp(`\\b${f.variables[0]}\\s*\\.\\s*(count|find|contains)\\s*\\(`).test(code) && f.name !== "Grouping in a hash map") return false;
    // a settled node is remembered as part of the search
    // which bracket closes which is no data
    if (f.id === "hash-lookup" && states(f.variables[0]).every((s) => s.kind === "map" && areBrackets(s.pairs.map((p) => String(p.key))))) return false;
    if (f.id === "hash-lookup") return !tables.includes(f.variables[0]) && !has("union-find").includes(f.variables[0]) && !found.some((g) => ["dijkstra", "prim"].includes(g.id));
    if (f.id === "frequency") return !exact.has(f.variables[0]) && !has("stable-matching").length;
    if (f.id === "bitmask-subsets") return !tables.length;
    if (f.id === "dp") return !exact.has(f.variables[0]) && !found.some((g) => ["union-find", "rolling-hash", "fast-power", "segment-tree", "gaussian-elimination", "dijkstra", "floyd-warshall"].includes(g.id));
    // the best sum also keeps smallest ones; a failure table walks two places over one word
    if (f.id === "two-pointers") return !has("segment-tree").includes(f.variables[0]);
    // links that all lead to a root are no list
    if (f.id === "list-reversal") return !found.some((g) => g.id === "union-find");
    if (f.id === "running-best") return !has("kadane").length;
    if (f.id === "sliding-window") return !found.some((g) => ["kmp", "z-function"].includes(g.id) && g.variables.includes(f.variables[0]));
    // the only grid is the table of answers: nothing is walked over
    if (f.id === "dfs" && !f.variables.length && !hasTree && !linked && !letters) return !has("union-find").length && (names.some((n) => states(n)[0]?.kind === "matrix" && !tables.includes(n)) || !found.some((g) => g.name === "Dynamic programming (memoised)"));
    return true;
  });
  // Huffman walks its tree, maximum flow searches for paths and Kruskal joins groups: that is a part
  const parts = ["bfs", "dfs", ...(found.some((f) => f.id === "kruskal") ? ["union-find"] : [])];
  const rank = (f: Finding) => (HELPERS.has(f.id) ? 2 : parts.includes(f.id) ? 1 : 0);
  return said.sort((a, b) => rank(a) - rank(b));
}
