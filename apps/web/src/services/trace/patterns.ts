// More rules for recognize.ts, each one self-contained. Most rebuild what the
// algorithm must have in memory (a failure table, running votes, merged
// intervals) and look for exactly that in the run.
import { distinct, falling, follows, number, numbers, rising, same, sequence, stops, type Finding, type Item, type Snapshot } from "./recognize";
import type { Shape } from "./project";

export interface Run {
  code: string;
  /** the words and numbers the program printed, in order */
  printed: string[];
  shots: Snapshot[];
  names: string[];
  states(name: string): Shape[];
  /** two scalars, in every state they were in together */
  together(p: string, q: string): [number, number][];
  linesWith(test: RegExp): number[];
  recursive: boolean;
  add(f: Finding): void;
}

const pairOf = (v: Item): number[] => (typeof v === "string" ? (v.match(/-?\d+/g) ?? []).map(Number) : []);

/** A grid's cells clockwise from the top left corner, the edge first. */
function spiral(rows: Item[][]): Item[] {
  const [first, ...rest] = rows;
  if (!first) return [];
  // take the top row, then turn what is left a quarter to the left
  return [...first, ...spiral((rest[0] ?? []).map((_, c) => rest.map((r) => r[r.length - 1 - c])))];
}

/** All opening or all closing brackets, as characters or as their codes. */
export const areBrackets = (items: Item[]) => items.length > 0 && ["([{<", ")]}>"].some((side) =>
  items.map(String).every((v) => side.includes(/^\d+$/.test(v) ? String.fromCharCode(Number(v)) : v.replace(/'/g, ""))));

/** Rows of two numbers, from a grid or from a list of pairs. */
export function intervals(s: Shape | undefined): [number, number][] | undefined {
  const rows = s?.kind === "matrix" ? s.rows.map((r) => r.map(Number)) : s?.kind === "seq" ? s.items.map(pairOf) : [];
  return rows.length && rows.every((r) => r.length === 2 && r[0] <= r[1]) ? (rows as [number, number][]) : undefined;
}

/**
 * A plain array used as a stack (`st[++top] = x`) or a queue (`q[tail++] = x`)
 * is shown to the rules as one: only the part between its ends counts.
 */
export function handMade(code: string, shots: Snapshot[]): Snapshot[] {
  const lines = code.split("\n");
  const up = (v: string) => new RegExp(`\\b${v}\\s*\\+\\+|\\+\\+\\s*${v}\\b`).test(code);
  const down = (v: string) => new RegExp(`\\b${v}\\s*--|--\\s*${v}\\b`).test(code);
  const views: { name: string; as: string; writes: RegExp; part(items: Item[], at: (v: string) => number | undefined): Item[] | undefined }[] = [];
  for (const m of code.matchAll(/\b(\w+)\s*\[\s*(\+\+)?\s*([A-Za-z_]\w*)\s*(\+\+)?\s*\]\s*=(?!=)/g)) {
    const [, name, , end] = m;
    if (views.some((v) => v.name === name) || !up(end)) continue;
    if (new RegExp(`\\bfor\\s*\\([^;]*\\b${end}\\s*=`).test(code)) continue; // a loop counter, not an end
    const writes = new RegExp(`\\b${name}\\s*\\[\\s*(\\+\\+)?\\s*${end}\\s*(\\+\\+)?\\s*\\]\\s*=(?!=)`);
    const head = code.match(new RegExp(`\\b(\\w+)\\s*(?:<|!=)\\s*${end}\\b`))?.[1];
    if (down(end)) {
      // empty is -1 when the index names the top, 0 when it names the next free cell
      const last = new RegExp(`\\b${end}\\s*=\\s*-\\s*1\\b`).test(code);
      const tested = new RegExp(`\\b${end}\\s*(==|!=|>=?|<)\\s*(-\\s*1|0)\\b`).test(code) || (!last && new RegExp(`\\b(?:while|if)\\s*\\(\\s*!?\\s*${end}\\s*(?:&&|\\|\\||\\))`).test(code));
      if (tested) views.push({ name, as: "stack", writes, part: (a, at) => { const t = at(end); return t === undefined ? undefined : a.slice(0, Math.max(0, last ? t + 1 : t)); } });
    } else if (head && up(head) && !down(head) && new RegExp(`\\bwhile\\s*\\(\\s*${head}\\s*(<|!=)\\s*${end}\\b`).test(code) &&
        new RegExp(`\\b${name}\\s*\\[\\s*${head}\\b`).test(code)) {
      views.push({ name, as: "queue", writes, part: (a, at) => { const [h, t] = [at(head), at(end)]; return h === undefined || t === undefined || h > t ? undefined : a.slice(h, t); } });
    }
  }
  // a vector or string only ever touched at its end; one that is not read there is a list or a path
  const lifo = new Set([...code.matchAll(/\b(?:vector\s*<[^;=(]*>|string)\s+(\w+)\s*[;={]/g)].map((m) => m[1]).filter((v) => {
    const used = [...code.matchAll(new RegExp(`\\b${v}\\b(?:\\s*\\.\\s*(\\w+))?`, "g"))].slice(1).map((m) => m[1]);
    return ["back", "pop_back", "push_back"].every((f) => used.includes(f)) && used.every((f) => /^(back|pop_back|push_back|emplace_back|empty|size)$/.test(f ?? ""));
  }));
  if (lifo.size) {
    shots = shots.map((shot) => ({ ...shot, vars: new Map([...shot.vars].map(([n, s]) => [n, !lifo.has(n) ? s : s.kind === "seq" && !s.as ? { ...s, as: "stack" } : s.kind === "scalar" && typeof s.value === "string" ? { kind: "seq", items: [...s.value], as: "stack" } : s])) }));
  }
  // a deque read by place and never popped is an array
  const rows = new Set([...code.matchAll(/\bdeque\s*<[^;=(]*>\s*&?\s*(\w+)/g)].map((m) => m[1]).filter((d) => new RegExp(`\\b${d}\\s*\\[`).test(code) && !new RegExp(`\\b${d}\\s*\\.\\s*pop_`).test(code)));
  if (rows.size) {
    shots = shots.map((shot) => ({ ...shot, vars: new Map([...shot.vars].map(([n, s]) => [n, rows.has(n) && s.kind === "seq" && s.as === "deque" ? { ...s, as: undefined } : s])) }));
  }
  // a vector the library keeps as a heap, and that loses its last cell, is a heap
  const heaps = new Set([...code.matchAll(/\bpop_heap\s*\(\s*(?:begin\s*\(\s*)?(\w+)/g)].map((m) => m[1]).filter((h) => new RegExp(`\\b${h}\\s*\\.\\s*pop_back\\b`).test(code)));
  if (heaps.size) {
    shots = shots.map((shot) => ({ ...shot, vars: new Map([...shot.vars].map(([n, s]) => [n, heaps.has(n) && s.kind === "seq" && !s.as ? { ...s, as: "heap" } : s])) }));
  }
  if (!views.length) return shots;
  const before = new Map<string, Shape>();
  return shots.map((shot) => {
    const vars = new Map(shot.vars);
    for (const { name, as, writes, part } of views) {
      const items = sequence(vars.get(name));
      if (!items) continue;
      // the index moved but the value is not in yet: still the old contents
      const pending = writes.test(lines[shot.line - 1] ?? "") && before.has(name);
      const held = pending ? undefined : part(items, (v) => number(vars.get(v)));
      const view: Shape = held ? { kind: "seq", items: held, as } : before.get(name) ?? { kind: "seq", items: [], as };
      before.set(name, view);
      vars.set(name, view);
    }
    return { ...shot, vars };
  });
}

export function morePatterns({ code, printed, shots, names, states, linesWith, recursive, add }: Run) {
  const ran = (at: number[], times = 1) => stops(code.split("\n"), shots, at) >= times;
  const scalars = names.filter((n) => number(states(n).at(-1)) !== undefined);
  const arrays = names.flatMap((name) => {
    const last = numbers(states(name).at(-1));
    return last ? [{ name, last }] : [];
  });

  // ── strings ───────────────────────────────────────────────────────────────
  // KMP: for each place, the longest start of the word that also ends there
  for (const { name, last } of arrays) {
    for (const word of names) {
      const w = sequence(states(word).at(-1));
      if (!w || w.length < 3 || !w.every((v) => typeof v === "string")) continue;
      const table = [0];
      for (let i = 1, k = 0; i < w.length; i++) {
        while (k && w[i] !== w[k]) k = table[k - 1];
        if (w[i] === w[k]) k++;
        table.push(k);
      }
      const offset = [table, [-1, ...table.slice(0, -1)], [-1, ...table], [0, ...table]];
      if (table.some((v) => v > 0) && offset.some((t) => same(t, last))) {
        add({ id: "kmp", name: "KMP string matching", why: `\`${name}\` says how much of \`${word}\` still matches after a mismatch`, lines: linesWith(new RegExp(`\\b${name}\\s*\\[`)).slice(0, 8), variables: [name, word] });
      }
    }
  }
  // brackets: a stack that only ever holds one side of them
  for (const name of names) {
    const lists = states(name).flatMap((s) => (s.kind === "seq" && s.as === "stack" ? [s.items] : []));
    // one may be kept with its place: `((, 3)`
    if (areBrackets(lists.flat().map((v) => String(v).match(/^\((.), .*\)$/)?.[1] ?? v)) && lists.some((l, i) => i > 0 && l.length < lists[i - 1].length)) {
      add({ id: "bracket-stack", name: "Bracket matching with a stack", why: `\`${name}\` holds the brackets still open; a closing one must match the last`, lines: linesWith(new RegExp(`\\b${name}\\s*\\.\\s*(push|pop|top)`)), variables: [name] });
    }
  }
  // the same with names, such as tags: a closing one must match the last, and none may be left
  for (const name of names) {
    const lists = distinct(states(name).flatMap((s) => (s.kind === "seq" && s.as === "stack" ? [s.items] : [])));
    const top = `\\b${name}\\s*\\.\\s*(?:top|back)\\s*\\(\\s*\\)`;
    const checked = linesWith(new RegExp(`${name}\\s*\\.\\s*(?:empty|size)\\s*\\(\\s*\\)[^;]*(?:\\|\\||&&)[^;]*${top}\\s*[!=]=`));
    const empty = [...code.matchAll(new RegExp(`\\b${name}\\s*\\.\\s*empty\\s*\\(|\\b${name}\\s*\\.\\s*size\\s*\\(\\s*\\)\\s*[=!]=\\s*0`, "g"))].length;
    const shrank = lists.filter((l, k) => k > 0 && l.length < lists[k - 1].length).length;
    if (checked.length && empty >= 2 && shrank >= 2 && lists.flat().every((v) => typeof v === "string" && !/^-?\d/.test(v))) {
      add({ id: "bracket-stack", name: "Matching pairs with a stack", why: `\`${name}\` holds what is still open; whatever closes must match the last one`, lines: linesWith(new RegExp(`\\b${name}\\s*\\.\\s*(push|pop|top|back)`)), variables: [name] });
    }
  }

  // ── linked structures ─────────────────────────────────────────────────────
  const shapes = shots.map((s) => Object.values(s.nodes)).reduce((a, b) => (b.length > a.length ? b : a), []);
  if (shapes.flatMap((n) => n.links).filter(([f]) => /\[\w\]$/.test(f)).length >= 3) {
    add({ id: "trie", name: "Trie", why: "each link stands for a letter, so words share their beginnings", lines: linesWith(/->\s*\w+\s*\[|new\s+\w+/).slice(0, 8), variables: [] });
  }
  // the links of a node sit in a map from letters
  const letter = code.match(/\bmap\s*<\s*char\s*,[^;]*>\s*(\w+)/)?.[1];
  if (letter) {
    const down = linesWith(new RegExp(`(?:->|\\.)\\s*${letter}\\s*(?:\\[|\\.\\s*(?:find|count|at|contains)\\s*\\()`));
    if (new RegExp(`\\b(\\w+)\\s*=\\s*\\1\\s*->\\s*${letter}\\s*(\\[|\\.\\s*at)|\\b(\\w+)\\s*=\\s*&?\\s*\\3\\s*(->|\\.)\\s*${letter}\\s*\\[`).test(code) && ran(down, 4)) {
      add({ id: "trie", name: "Trie", why: `\`${letter}\` leads from a node to the next by a letter, so words share their beginnings`, lines: down, variables: [] });
    }
  }
  if (shapes.filter((n) => n.tree).length >= 4) {
    const nodes = shots.map((s) => s.nodes).reduce((a, b) => (Object.keys(b).length >= Object.keys(a).length ? b : a), {});
    const inner = new Set(Object.values(nodes).flatMap((n) => n.links.map(([, to]) => to)));
    const root = Object.keys(nodes).find((id) => nodes[id].tree && !inner.has(id));
    const order: number[] = [];
    const walk = (id: string | undefined, depth: number) => {
      const n = id === undefined ? undefined : nodes[id];
      if (!n || depth > 100) return;
      const right = n.links.find(([f]) => /^r/i.test(f)); // `right`, `r`, `rc`
      walk(n.links.find((l) => l !== right && !/^(p|up|par)/i.test(l[0]))?.[1], depth + 1);
      order.push(Number(n.label.split(",")[0])); // the key, before a height or a count
      walk(right?.[1], depth + 1);
    };
    walk(root, 0);
    const compared = linesWith(/(\b\w+\s*(<=?|>=?)\s*(?:\w+|\(\s*\*\s*\w+\s*\))\s*->\s*(val|data|key|value|k|v|x)\b|->\s*(val|data|key|value|k|v|x)\s*(<=?|>=?)\s*\w+)/);
    if (order.length >= 4 && rising(order) && ran(compared, 3)) {
      add({ id: "bst", name: "Binary search tree", why: "smaller values are on the left and larger on the right, and each comparison picks a side", lines: compared, variables: [] });
    }
  }
  // a heap made by hand: cells change places with the one at half or twice their
  // number, and what is taken out one by one is in order
  const child = linesWith(/\b2\s*\*\s*\w+\s*\+\s*[12]\b|\b\w+\s*\*\s*2\s*\+\s*[12]\b/);
  const sunk = linesWith(/\bswap\s*\(\s*\w+\s*\[|\bswap\s*\(\s*\*/);
  const drained = child.length && ran(child, 2) && ran(sunk, 3) && arrays.find(({ name, last }) => {
    const sizes = states(name).flatMap((s) => (s.kind === "seq" ? [s.items.length] : []));
    return last.length >= 5 && rising(last) && sizes[0] === 0 && sizes.every((v, i) => i === 0 || v === sizes[i - 1] + 1) && new RegExp(`\\b${name}\\s*\\.\\s*(?:push_back|emplace_back)\\s*\\([^;]*\\(`).test(code);
  });
  if (drained) {
    add({ id: "sorting", name: "Heap sort", why: `values are taken off the top of a heap one by one, so \`${drained.name}\` ends up in order`, lines: [...new Set([...child, ...sunk])], variables: [drained.name] });
  }
  // two lists walked together, always taking the smaller head
  const heads = code.match(/\b(\w+)\s*->\s*(\w+)\s*[<>]=?\s*(\w+)\s*->\s*\2\b/);
  if (heads && heads[1] !== heads[3]) {
    const [, a, , b] = heads;
    const next = (n: string) => new RegExp(`\\b${n}\\s*=\\s*${n}\\s*->\\s*next|\\(\\s*${n}\\s*->\\s*next\\s*,|,\\s*${n}\\s*->\\s*next\\s*\\)`);
    const at = [...linesWith(next(a)), ...linesWith(next(b))];
    if (next(a).test(code) && next(b).test(code) && ran(at, 3)) {
      // split in the middle with a slow and a fast pointer, over and over
      if (recursive && /\b(\w+)\s*=\s*\1\s*->\s*(\w+)\s*->\s*\2\s*;/.test(code)) {
        add({ id: "sorting", name: "Merge sort", why: `the list is split in the middle, each half is sorted by the same function, and \`${a}\` and \`${b}\` are merged`, lines: at, variables: [a, b] });
      }
      add({ id: "two-pointers", name: "Merging two sorted lists", why: `the smaller of \`${a}\` and \`${b}\` is taken, and that pointer moves on`, lines: at, variables: [a, b] });
    }
  }

  // ── running values ────────────────────────────────────────────────────────
  for (const { name: array, last: a } of arrays) {
    if (a.length < 4) continue;
    // Boyer-Moore: one candidate, votes for and against
    const votes: number[] = [];
    const chosen: number[] = [];
    let candidate = a[0];
    let count = 0;
    for (const v of a) {
      if (!count) candidate = v;
      count += v === candidate ? 1 : -1;
      votes.push(count);
      chosen.push(candidate);
    }
    const voter = new Set(a).size < a.length && votes.includes(0) && scalars.find((n) => follows(states(n).map(number), distinct(votes)));
    const pick = voter && scalars.find((n) => n !== voter && follows(states(n).map(number), distinct(chosen)) && new RegExp(`\\b${n}\\s*=`).test(code));
    // a counter that only goes down is no vote
    const up = new RegExp(`\\b${voter}\\s*(\\+\\+|\\+=|=[^=;]*\\+)|\\+\\+\\s*${voter}\\b`).test(code);
    if (voter && pick && up && new RegExp(`\\b${voter}\\s*(--|-=\\s*1|\\+=.*\\?)|--\\s*${voter}\\b`).test(code)) {
      add({ id: "voting", name: "Boyer-Moore majority vote", why: `\`${voter}\` goes up for \`${pick}\` and down for anything else; at 0 a new candidate is taken`, lines: linesWith(new RegExp(`\\b(${voter}|${pick})\\s*(=[^=]|\\+\\+|--|\\+=|-=)|(\\+\\+|--)\\s*${voter}\\b`)), variables: [pick, voter, array] });
    }
    // the smallest value so far, taken away from each later one
    const lowest = distinct(a.map((_, i) => Math.min(...a.slice(0, i + 1))));
    // the largest so far minus the smallest is only the range
    const highest = distinct(a.map((_, i) => Math.max(...a.slice(0, i + 1))));
    const top = scalars.filter((n) => same(distinct(states(n).map(number)), highest));
    const low = lowest.length >= 2 && scalars.find((n) => follows(states(n).map(number), lowest) && states(n).length <= lowest.length + 2 && [...code.matchAll(new RegExp(`([\\w\\])]+)\\s*-\\s*${n}\\b`, "g"))].some((m) => !top.includes(m[1])) && new RegExp(`\\bmin\\s*\\([^;]*\\b${n}\\b|<=?\\s*${n}\\b|\\b${n}\\s*>`).test(code));
    if (low) {
      add({ id: "running-best", name: "Running minimum", why: `\`${low}\` is the smallest value of \`${array}\` so far, and each value is compared with it`, lines: linesWith(new RegExp(`\\b${low}\\b`)).slice(0, 8), variables: [low, array] });
    }
    // sums of all beginnings, kept in a map
    const sums = new Set(a.map((_, i) => a.slice(0, i + 1).reduce((x, y) => x + y, 0)));
    const kept = names.find((n) => {
      // the run may stop at the first sum that was there before
      const asked = code.match(new RegExp(`\\b${n}\\s*\\.\\s*(?:count|find|contains|insert)\\s*\\(\\s*(\\w+)\\b`))?.[1];
      const run = asked && scalars.includes(asked) && new RegExp(`\\b${asked}\\s*\\+=`).test(code) ? distinct(states(asked).map(number)).filter((v, i) => i || v !== 0) : [];
      const begun = a.map((_, i) => a.slice(0, i + 1).reduce((x, y) => x + y, 0)).slice(0, run.length);
      const s = states(n).at(-1);
      const keys = s?.kind === "map" ? s.pairs.map((p) => Number(p.key)) : s?.kind === "set" ? s.items.map(Number) : [];
      if (!same(begun, a.slice(0, begun.length)) && same(run, begun) && new Set(begun).size >= 3 && begun.every((v) => keys.includes(v)) && keys.every((k) => k === 0 || begun.includes(k))) return true;
      return keys.length >= 3 && sums.size >= 3 && !same([...sums].sort(), [...new Set(a)].sort()) &&
        [...sums].every((v) => keys.includes(v)) && keys.every((k) => k === 0 || sums.has(k));
    });
    if (kept) {
      add({ id: "prefix-sum", name: "Prefix sum", why: `\`${kept}\` remembers the sum of every beginning of \`${array}\``, lines: linesWith(new RegExp(`\\b${kept}\\s*(\\[|\\.)`)), variables: [kept, array] });
    }
  }
  for (const { name: array, last: a } of arrays) {
    // the sum on the left against what is left of the total
    const sums = distinct(a.map((_, i) => a.slice(0, i).reduce((x, y) => x + y, 0)));
    const total = a.length >= 4 && scalars.find((n) => states(n).some((s) => number(s) === a.reduce((x, y) => x + y, 0)) && new RegExp(`\\b${n}\\s*-\\s*\\w`).test(code));
    const left = total && scalars.find((n) => n !== total && follows(sums, distinct(states(n).flatMap((s) => number(s) ?? []))) && distinct(states(n)).length >= 3 &&
      new RegExp(`\\b${total}\\s*-\\s*${n}\\b`).test(code) && new RegExp(`\\b${n}\\s*\\+=`).test(code));
    if (left) {
      add({ id: "prefix-sum", name: "Prefix sum", why: `\`${left}\` is the sum of \`${array}\` so far, and \`${total}\` minus it is the rest`, lines: linesWith(new RegExp(`\\b${left}\\b`)).slice(0, 8), variables: [left, total, array] });
    }
  }
  // beginnings whose sums leave the same remainder: what lies between them divides
  for (const m of code.matchAll(/\b(\w+)\s*=(?!=)[^;=]*\b\1\s*\+[^;=]*%[^;=]*;/g)) {
    const seen = linesWith(new RegExp(`\\w\\s*(\\+=|=[^;=]*\\+)\\s*\\w+\\s*\\[\\s*${m[1]}\\s*\\]`));
    const kept = new RegExp(`\\b\\w+\\s*\\[\\s*${m[1]}\\s*\\]\\s*(\\+\\+|\\+=\\s*1\\b)|\\+\\+\\s*\\w+\\s*\\[\\s*${m[1]}\\s*\\]`).test(code);
    if (kept && ran(seen, 3)) {
      add({ id: "prefix-sum", name: "Prefix sum", why: `\`${m[1]}\` is the remainder of the sum so far; two places with the same one have a sum between them that divides`, lines: [...new Set([...linesWith(new RegExp(`\\b${m[1]}\\s*=(?!=)`)), ...seen])], variables: [m[1]] });
    }
  }
  // each pointer goes on at the head of the other list, so both walk the same distance
  const crossed = [...code.matchAll(/\b(\w+)\s*=\s*(?:\(\s*)?(?:!\s*)?\1\b[^;?]*\?\s*([^;:]+):\s*([^;]+);/g)].filter((m) => new RegExp(`\\b${m[1]}\\s*->\\s*\\w+`).test(m[2] + m[3]));
  if (crossed.length === 2 && new RegExp(`\\b(${crossed[0][1]}\\s*!=\\s*${crossed[1][1]}|${crossed[1][1]}\\s*!=\\s*${crossed[0][1]})\\b`).test(code)) {
    const [a, b] = crossed.map((m) => m[1]);
    const at = linesWith(new RegExp(`\\b(${a}|${b})\\s*=(?!=)[^;]*\\?`));
    if (ran(at, 4)) add({ id: "two-pointers", name: "Two pointers over two lists", why: `\`${a}\` and \`${b}\` each go on in the other list at the end, so they meet where the lists join`, lines: at, variables: [a, b] });
  }
  // each node is cut out and put in where the first larger one stands
  const put = code.match(/\b(\w+)\s*->\s*(\w+)\s*=\s*(\w+)\s*->\s*\2\s*;\s*\3\s*->\s*\2\s*=\s*\1\s*;/);
  if (put) {
    const [, node, link, at] = put;
    const ahead = `\\b${at}\\s*->\\s*${link}\\s*->\\s*\\w+`;
    const own = `\\b${node}\\s*->\\s*\\w+`;
    const walk = new RegExp(`\\bwhile\\s*\\([^;{]*(${ahead}\\s*[<>]=?\\s*${own}|${own}\\s*[<>]=?\\s*${ahead})[^;{]*\\)\\s*\\{?\\s*${at}\\s*=\\s*${at}\\s*->\\s*${link}\\b`);
    const lines = linesWith(new RegExp(`\\b(${node}|${at})\\s*->\\s*${link}\\s*=(?!=)`));
    // the next one is remembered first, so it goes on through the old list
    if (walk.test(code) && ran(lines, 6) && new RegExp(`=\\s*${node}\\s*->\\s*${link}\\s*;`).test(code.slice(0, put.index))) {
      add({ id: "sorting", name: "Insertion sort", why: `each node \`${node}\` is taken out and put in after \`${at}\`, the last smaller one`, lines, variables: [node, at] });
    }
  }
  // what the next value beats is dropped from the end, then it goes in
  for (const m of code.matchAll(/\bwhile\s*\((?=[^;{]*[<>])[^;{]*?\b(\w+)\s*\.\s*(back|top)\s*\(\s*\)[^;{]*\)\s*\{?[^}]*?\b\1\s*\.\s*pop(?:_back)?\s*\(/g)) {
    const name = m[1];
    const test = m[0].slice(0, m[0].lastIndexOf(")")).replace(/->/g, ".");
    const top = `(?:\\w+\\s*\\[\\s*)?\\b${name}\\s*\\.\\s*${m[2]}\\s*\\(\\s*\\)(?:\\s*\\.\\s*\\w+)?(?:\\s*\\])?`;
    const beats = new RegExp(`${top}\\s*[<>]=?\\s*[A-Za-z_]|[\\w\\])]\\s*[<>]=?\\s*${top}`).test(test);
    const [pops, puts] = ["\\.\\s*pop(?:_back)?\\s*\\(", "(?:\\.\\s*(?:push|emplace)(?:_back)?\\s*\\(|\\+=)"].map((f) => linesWith(new RegExp(`\\b${name}\\s*${f}`)));
    // a loop on one line may never be stopped at; then the values show it
    const held = states(name).flatMap((s) => { const v = sequence(s); return v?.length ? [v] : []; });
    const dropped = held.some((v, k) => k > 0 && !same(held[k - 1], v.slice(0, held[k - 1].length)));
    if (beats && !new RegExp(`\\b${name}\\s*\\.\\s*pop_front\\b|priority_queue[^;]*\\b${name}\\b`).test(code) && (ran(pops, 2) || dropped) && ran(puts, 3)) {
      add({ id: "monotonic-stack", name: "Monotonic stack", why: `whatever at the end of \`${name}\` the next value beats is dropped before it goes in`, lines: [...new Set([...pops, ...puts])], variables: [name] });
    }
  }
  // fast power: the exponent halves while something is squared
  // a matrix is squared by a function: `m = mul(m, m)`
  const squares = linesWith(/\b(\w+)\s*\*=\s*\1\b|\b(\w+)\s*\*\s*\2\b|\b(\w+)\s*=\s*\w+\s*\(\s*\3\s*,\s*\3\s*[,)]/);
  if (ran(squares, 2)) {
    for (const e of scalars) {
      const all = distinct(shots.flatMap(({ vars }) => number(vars.get(e)) ?? []));
      const start = all.findIndex((v) => v >= 4);
      let halved = 0;
      for (let k = start; k >= 0 && k + 1 < all.length; k++) {
        if (all[k + 1] === Math.floor(all[k] / 2)) halved++;
        else if (all[k + 1] !== all[k] - 1) break; // odd ones may first drop by one
      }
      if (halved >= 2 && new RegExp(`\\b${e}\\s*(/=?\\s*2|>>=?\\s*1)`).test(code)) {
        add({ id: "fast-power", name: "Fast power by squaring", why: `\`${e}\` halves each time while the base or result is squared`, lines: squares, variables: [e] });
      }
    }
  }

  // ── lists of ranges ───────────────────────────────────────────────────────
  for (const from of names) {
    const rows = intervals(states(from).at(-1));
    if (!rows || rows.length < 3) continue;
    const merged: [number, number][] = [];
    for (const [a, b] of [...rows].sort((x, y) => x[0] - y[0] || x[1] - y[1])) {
      const top = merged.at(-1);
      if (top && a <= top[1]) top[1] = Math.max(top[1], b);
      else merged.push([a, b]);
    }
    const into = merged.length < rows.length && names.find((n) => n !== from && states(n).some((s) => same(intervals(s), merged)));
    if (into) {
      add({ id: "intervals", name: "Merging intervals", why: `\`${into}\` ends up as \`${from}\` with every overlap joined`, lines: linesWith(new RegExp(`\\b${into}\\b`)).slice(0, 8), variables: [from, into] });
    }
  }

  // a window over an array, with its best value kept at the front of a deque
  const leaves = code.match(/\b(\w+)\s*\.\s*front\s*\(\s*\)(?:\s*\.\s*second)?\s*(?:==|<=?)\s*(\w+)\s*-\s*\w+|\b(\w+)\s*-\s*(\w+)\s*\.\s*front\s*\(\s*\)(?:\s*\.\s*second)?\s*(?:==|>=?)\s*\w+/);
  if (leaves) {
    const [d, i] = [leaves[1] ?? leaves[4], leaves[2] ?? leaves[3]];
    const pops = (end: string) => linesWith(new RegExp(`\\b${d}\\s*\\.\\s*pop_${end}\\b`));
    // the pops share a line with their loop, which leaves no step: look at what is held
    const held = states(d).flatMap((s) => (s.kind === "seq" && s.as === "deque" ? [s.items] : []));
    const cut = held.some((h, k) => k > 0 && held[k - 1].length > 0 && h.length <= held[k - 1].length);
    if (pops("front").length && pops("back").length && cut && held.some((h) => h.length >= 2)) {
      add({ id: "sliding-window", name: "Sliding window", why: `\`${d}\` drops positions that fall out of the window ending at \`${i}\`, and its front is the best one left`, lines: [...pops("front"), ...pops("back")], variables: [d, i] });
    }
  }

  // or a queue of times: what is too old leaves at the front
  const old = code.match(/\bwhile\s*\([^;{]*?\b(\w+)\s*\.\s*front\s*\(\s*\)[^;{]*\)\s*\{?\s*\1\s*\.\s*pop(?:_front)?\s*\(/);
  if (old) {
    const q = old[1];
    const front = `\\b${q}\\s*\\.\\s*front\\s*\\(\\s*\\)(?:\\s*\\.\\s*\\w+)?`;
    const now = old[0].match(new RegExp(`${front}\\s*<=?\\s*(\\w+)\\s*-|\\b(\\w+)\\s*-\\s*${front}\\s*>|${front}\\s*\\+\\s*\\w+\\s*<=?\\s*(\\w+)`))?.slice(1).find((v) => v);
    const puts = linesWith(new RegExp(`\\b${q}\\s*\\.\\s*(?:push|emplace)(?:_back)?\\s*\\([^;]*\\b${now}\\b`));
    if (now && !new RegExp(`\\b${q}\\s*\\.\\s*pop_back\\b`).test(code) && ran(puts, 3)) {
      add({ id: "sliding-window", name: "Sliding window", why: `\`${q}\` holds what is recent enough: \`${now}\` goes in at the back, and what is too old leaves at the front`, lines: [...new Set([...puts, ...linesWith(new RegExp(`\\b${q}\\s*\\.\\s*pop`))])], variables: [q, now] });
    }
  }

  // ── grids and sorted rows ─────────────────────────────────────────────────
  // the variable that ends up holding these items, "" when they are only printed
  const result = (items: Item[]) => {
    const kept = names.find((n) => same(states(n).at(-1), { kind: "seq", items }));
    if (kept) return kept;
    const words = items.map(String);
    // letters may be printed with nothing between them
    const glued = words.every((w) => /^[^\d\s]$/.test(w)) && printed.some((p) => p.includes(words.join("")));
    return glued || printed.some((_, k) => words.every((w, j) => printed[k + j] === w)) ? "" : undefined;
  };
  for (const grid of names) {
    const all = states(grid).flatMap((s) => (s.kind === "matrix" ? [s.rows] : []));
    const rows = all.at(-1);
    if (!rows) continue;
    // smaller grids read the same in a zigzag
    if (rows.length >= 3 && rows[0].length >= 3 && rows.every((r) => r.length === rows[0].length)) {
      const turned = rows[0].map((_, c) => rows.map((r) => r[c]));
      const orders = [spiral(rows), spiral(turned)]; // clockwise, and the other way
      const varied = new Set(rows.flat()).size >= 5;
      const out = varied ? orders.map(result).find((o) => o !== undefined) : undefined;
      const filled = varied && all.length >= 3 && orders.some((o) => o.every((v, i) => i === 0 || v === Number(o[i - 1]) + 1));
      if (out !== undefined || filled) {
        add({ id: "spiral", name: "Spiral matrix traversal", why: out ? `\`${out}\` holds \`${grid}\` read around the edge and then inwards` : out === "" ? `\`${grid}\` is printed around the edge and then inwards` : `\`${grid}\` is filled around the edge and then inwards`, lines: linesWith(new RegExp(`\\b${grid}\\s*\\[[^\\]]*\\]\\s*\\[`)), variables: out ? [grid, out] : [grid] });
      }
    }
    // one value of each sorted row waits in the heap
    if (rows.length >= 2 && rows.every((r) => r.length && r.every((v) => typeof v === "number") && rising(r as number[]))) {
      const merged = rows.flat().sort((x, y) => Number(x) - Number(y));
      // rows that follow on from each other are in order without a merge
      const heap = merged.length > rows.length && !same(merged, rows.flat()) && names.find((n) => {
        const sizes = states(n).flatMap((s) => (s.kind === "seq" && s.as === "heap" ? [s.items.length] : []));
        return Math.max(0, ...sizes) >= 2 && Math.max(...sizes) <= rows.length;
      });
      const out = heap ? result(merged) : undefined;
      if (heap && out !== undefined) {
        add({ id: "k-way-merge", name: "K-way merge with a heap", why: `\`${heap}\` holds the next value of each sorted row of \`${grid}\`, and the smallest ${out ? `goes to \`${out}\`` : "is printed"}`, lines: linesWith(new RegExp(`\\b${heap}\\s*\\.\\s*(push|emplace|pop|top)`)), variables: out ? [heap, grid, out] : [heap, grid] });
      }
    }
  }
  // the same over linked lists: what follows the smallest node goes in next
  for (const heap of names) {
    const sizes = states(heap).flatMap((s) => (s.kind === "seq" && s.as === "heap" ? [s.items.length] : []));
    const refill = linesWith(new RegExp(`\\b${heap}\\s*\\.\\s*(push|emplace)\\s*\\([^;]*->\\s*next\\b`));
    if (refill.length && Math.max(0, ...sizes) >= 2 && ran(refill, 2)) {
      add({ id: "k-way-merge", name: "K-way merge with a heap", why: `\`${heap}\` holds the head of each list; the smallest is taken and the node after it goes in`, lines: linesWith(new RegExp(`\\b${heap}\\s*\\.\\s*(push|emplace|pop|top)`)), variables: [heap] });
    }
  }

  // ── remembered answers ────────────────────────────────────────────────────
  if (recursive) {
    // functions that call themselves
    const again = [...new Set(shots.flatMap(({ fns }) => fns.filter((f, i) => fns.indexOf(f) !== i)))].map((f) => f.replace(/\(.*/, "").split("::").at(-1)!);
    for (const name of names) {
      const kind = states(name)[0]?.kind;
      const cell = `\\b${name}\\s*(?:\\[(?:[^\\[\\]]|\\[[^\\]]*\\])*\\]\\s*)+`;
      const found = code.match(new RegExp(`\\b(\\w+)\\s*=\\s*${name}\\s*\\.\\s*find\\b`))?.[1];
      const reads = linesWith(new RegExp(`return\\s+${cell};|return\\s+${name}\\s*\\.\\s*at\\b${found ? `|return\\s+${found}\\s*->\\s*second\\b` : ""}`));
      // the answer may wait in a variable: `res = f(n - 1) + f(n - 2); memo[n] = res;`
      const kept = [...code.matchAll(new RegExp(`\\b(\\w+)\\s*[-+*]?=(?!=)[^;]*\\b(?:${again.join("|") || "$^"})\\s*\\(`, "g"))].map((m) => m[1]);
      const writes = linesWith(new RegExp(`${cell}=(?!=).*\\(|${cell}=(?!=)[^;]*\\b(?:${kept.join("|") || "$^"})\\b`));
      // or through a reference to its cell
      const ref = code.match(new RegExp(`&\\s*(\\w+)\\s*=\\s*${cell};`))?.[1];
      if (ref) {
        reads.push(...linesWith(new RegExp(`return\\s+${ref}\\s*(?:[-+]\\s*\\d+\\s*)?;`)));
        writes.push(...linesWith(new RegExp(`(?:^|[^&\\w]\\s*)${ref}\\s*=(?!=)[^;]*\\b(?:${kept.join("|") || "$^"})\\b`)));
        writes.push(...linesWith(new RegExp(`(?:\\b|return\\s+)${ref}\\s*=(?!=)[^;]*\\b(?:${again.join("|") || "$^"})\\s*\\(`)));
      }
      if ((kind === "seq" || kind === "map" || kind === "matrix") && reads.length && writes.length && states(name).length >= 3) {
        add({ id: "dp", name: "Dynamic programming (memoised)", why: `\`${name}\` remembers each answer, so no call is worked out twice`, lines: [...new Set([...reads, ...writes])], variables: [name] });
      }
    }
  }
}

/**
 * What the code spells out, for runs that end before they show it: a search that
 * hits at once, or a program that got no input. Only shapes with one meaning.
 */
export function spelledOut({ code, shots, together, linesWith, add }: Run) {
  const ran = (at: number[]) => shots.some((s) => at.includes(s.line));
  const short = "the run ended too soon to show it, but the code";

  const middle = code.match(/\b(\w+)\s*=\s*(?:(\w+)\s*\+\s*\(+\s*(\w+)\s*-\s*\2\s*(?:\+\s*1\s*)?\)\s*(?:\/\s*2|>>\s*1)|\(\s*(\w+)\s*\+\s*(\w+)\s*(?:\+\s*1\s*)?\)\s*(?:\/\s*2|>>\s*1)|(\w+)\s*\+\s*(\w+)\s*(?:\+\s*1\s*)?>>\s*1|(?:std\s*::\s*)?midpoint\s*\(\s*(\w+)\s*,\s*(\w+)\s*\))/);
  if (middle) {
    const mid = middle[1];
    const [x, y] = [middle[2] ?? middle[4] ?? middle[6] ?? middle[8], middle[3] ?? middle[5] ?? middle[7] ?? middle[9]];
    const moved = (n: string) => new RegExp(`\\b${n}\\s*=\\s*${mid}\\b`).test(code);
    const either = new RegExp(`\\?\\s*(${x}\\s*:\\s*${y}|${y}\\s*:\\s*${x})\\s*\\)\\s*=\\s*${mid}\\b`).test(code);
    if ((either || (moved(x) && moved(y))) && ran(linesWith(new RegExp(`\\b${mid}\\s*=[^=]`)))) {
      const pairs = together(x, y);
      add({ id: "binary-search", name: "Binary search", why: pairs.length > 3 ? `\`${mid}\` halves the range between \`${x}\` and \`${y}\`` : `${short} halves the range between \`${x}\` and \`${y}\``, lines: linesWith(new RegExp(`\\b${mid}\\b`)).slice(0, 8), variables: [x, y, mid] });
    }
  }
  // the range as a start and a length that halves
  const span = !middle && code.match(/\b(\w+)\s*=\s*(\w+)\s*(?:\/\s*2|>>\s*1)\s*;/);
  if (span) {
    const [, half, count] = span;
    const from = code.match(new RegExp(`\\b(\\w+)\\s*(?:\\+=\\s*${half}|=\\s*\\w+\\s*\\+\\s*(?:1\\b|${half}))`))?.[1];
    const sizes = distinct(shots.flatMap(({ vars }) => number(vars.get(count)) ?? []));
    const cut = new RegExp(`\\b${count}\\s*(?:=\\s*${half}\\b|-=\\s*${half}\\b|=\\s*${count}\\s*-\\s*${half}\\b)`);
    const probe = new RegExp(`=\\s*\\w+\\s*\\+\\s*${half}\\s*;|\\[\\s*\\w+\\s*\\+\\s*${half}\\s*(?:-\\s*1\\s*)?\\]`);
    if (from && cut.test(code) && probe.test(code) && sizes.length >= 3 && sizes.every((v, k) => k === 0 || v <= sizes[k - 1] || v === sizes[0])) {
      add({ id: "binary-search", name: "Binary search", why: `\`${count}\`, the length of the range still searched, halves each time`, lines: [...new Set([...linesWith(cut), ...linesWith(probe)])], variables: [from, count, half] });
    }
  }
  // or a step that halves, taken whenever it does not go too far
  for (const m of code.matchAll(/\b(\w+)\s*\+=\s*(\w+)\s*[;,)}]/g)) {
    const [, at, step] = m;
    const sizes = distinct(shots.flatMap(({ vars }) => number(vars.get(step)) ?? []));
    const tried = linesWith(new RegExp(`\\[\\s*${at}\\s*\\+\\s*${step}\\s*\\]`));
    if (sizes.length >= 3 && sizes.every((v, k) => k === 0 || v === Math.floor(sizes[k - 1] / 2)) && tried.length && ran(tried) && new RegExp(`\\b(if|while)\\b[^;]*\\[\\s*${at}\\s*\\+\\s*${step}\\s*\\]`).test(code)) {
      add({ id: "binary-search", name: "Binary search by halving steps", why: `\`${step}\` halves each time, and \`${at}\` moves on by it unless that goes too far`, lines: tried, variables: [at, step] });
    }
  }
  const loop = !middle && code.match(/\bwhile\s*\(\s*(\w+)\s*<=?\s*(\w+)\b/);
  if (loop) {
    const [, p, q] = loop;
    const steps = [new RegExp(`\\b${p}\\s*\\+\\+|\\+\\+\\s*${p}\\b|\\b${p}\\s*\\+=\\s*1`), new RegExp(`\\b${q}\\s*--|--\\s*${q}\\b|\\b${q}\\s*-=\\s*1`)];
    // `grid[p][c]` is a row, not a value: two pointers walk one list
    const array = code.match(new RegExp(`\\b(\\w+)\\s*\\[\\s*${p}\\s*\\](?!\\s*\\[)`))?.[1];
    if (array && steps.every((s) => s.test(code)) && new RegExp(`\\b${array}\\s*\\[\\s*${q}\\s*\\](?!\\s*\\[)`).test(code) && ran(linesWith(new RegExp(`\\bwhile\\s*\\(\\s*${p}\\b`)))) {
      add({ id: "two-pointers", name: "Two pointers", why: `${short} moves \`${p}\` and \`${q}\` towards each other over \`${array}\``, lines: [...new Set(steps.flatMap(linesWith))], variables: [array, p, q] });
    }
  }
  // the same with pointers or iterators, which hold no number to look at
  const ends = !middle && code.match(/\b(?:while\s*\(|for\s*\([^;]*;)\s*(\w+)\s*(?:<=?|!=)\s*(\w+)\b/);
  if (ends && ends[1] !== ends[2]) {
    const [, p, q] = ends;
    const steps = [new RegExp(`\\b${p}\\s*\\+\\+|\\+\\+\\s*${p}\\b`), new RegExp(`\\b${q}\\s*--|--\\s*${q}\\b`)];
    const at = [...new Set(steps.flatMap(linesWith))];
    const read = [p, q].every((v) => new RegExp(`[=(<>!+\\-,;{]\\s*\\*\\s*(?:--|\\+\\+)?\\s*${v}\\b`).test(code));
    if (read && steps.every((s) => s.test(code)) && stops(code.split("\n"), shots, at) >= 2) {
      add({ id: "two-pointers", name: "Two pointers", why: `\`${p}\` moves right and \`${q}\` moves left until they meet`, lines: at, variables: [p, q] });
    }
  }
  // by the right-to-left bits of the exponent, all in the head of one loop
  const bits = code.match(/\b(\w+)\s*(?:>>=\s*1|\/=\s*2)/);
  const square = code.match(/\b(\w+)\s*(?:\*=\s*\1\b|=\s*\(?\s*\1\s*\*\s*\1\b)/);
  if (bits && square) {
    const at = linesWith(new RegExp(`\\b${square[1]}\\s*(\\*=|=(?!=))[^;]*\\b${square[1]}\\b`));
    const odd = new RegExp(`\\bif\\s*\\(\\s*${bits[1]}\\s*(?:&|%)\\s*[12]\\s*(?:==\\s*1\\s*)?\\)[^;]*\\b(\\w+)\\s*(?:\\*=|=\\s*\\(?\\s*\\w+\\s*\\*)[^;]*;`).test(code);
    if (odd && ran(at)) add({ id: "fast-power", name: "Fast power by squaring", why: `\`${bits[1]}\` halves each time while \`${square[1]}\` is squared`, lines: at, variables: [bits[1], square[1]] });
  }
  const best = code.match(/\b(\w+)\s*=\s*(?:std::)?max\s*(?:<\w+>)?\s*\(\s*(?:([^,()]+),\s*\1\s*\+\s*\2|\1\s*\+\s*([^,()]+),\s*\3|([^,()]+),\s*\4\s*\+\s*\1)\s*\)/);
  if (best && ran(linesWith(new RegExp(`\\b${best[1]}\\s*=.*max`)))) {
    add({ id: "kadane", name: "Kadane's maximum subarray", why: `\`${best[1]}\` either grows by the next value or starts again from it`, lines: linesWith(new RegExp(`\\b${best[1]}\\s*=.*max`)), variables: [best[1]] });
  }
  // the table of a word says where to go on after a mismatch
  const back = code.match(/\b(\w+)\s*=\s*(\w+)\s*\[\s*\1\s*-\s*1\s*\]/);
  if (back && new RegExp(`\\b(\\w+)\\s*\\[[^\\]]*\\]\\s*[!=]=\\s*\\w+\\s*\\[\\s*${back[1]}\\s*\\]|\\b\\w+\\s*\\[\\s*${back[1]}\\s*\\]\\s*[!=]=`).test(code) && ran(linesWith(new RegExp(`\\b${back[2]}\\s*\\[`)))) {
    add({ id: "kmp", name: "KMP string matching", why: `after a mismatch \`${back[1]}\` falls back to what \`${back[2]}\` says still matches`, lines: linesWith(new RegExp(`\\b${back[2]}\\s*\\[`)), variables: [back[2], back[1]] });
  }
  const empty = code.match(/\bif\s*\(\s*(?:!\s*(\w+)|(\w+)\s*==\s*0)\s*\)\s*\{?\s*(\w+)\s*=[^=]/);
  if (empty) {
    const votes = empty[1] ?? empty[2];
    const at = linesWith(new RegExp(`\\b${votes}\\s*--|--\\s*${votes}\\b`));
    if (at.length && new RegExp(`\\b${votes}\\s*\\+\\+|\\+\\+\\s*${votes}\\b`).test(code) && new RegExp(`\\b${empty[3]}\\s*==\\s*(?!null|NULL|\\d)\\w|\\w\\s*==\\s*${empty[3]}\\b`).test(code) && !new RegExp(`\\b${empty[3]}\\s*->`).test(code) && ran(at)) {
      add({ id: "voting", name: "Boyer-Moore majority vote", why: `\`${votes}\` goes up for \`${empty[3]}\` and down for anything else; at 0 a new candidate is taken`, lines: at, variables: [empty[3], votes] });
    }
  }
  const cut = code.match(/\bif\s*\(\s*(?:\(\s*int\s*\)\s*)?(\w+)\s*\.\s*size\s*\(\s*\)\s*>\s*\w+\s*\)\s*\{?\s*\1\s*\.\s*pop\s*\(/);
  if (cut && new RegExp(`\\bpriority_queue\\b[^;]*\\b${cut[1]}\\b`).test(code)) {
    add({ id: "top-k", name: "Top-K with a heap", why: `\`${cut[1]}\` is cut back to a fixed size after each push`, lines: linesWith(new RegExp(`\\b${cut[1]}\\s*\\.\\s*(push|pop|size)`)), variables: [cut[1]] });
  }
}

/** Sorts that work in passes, by the state each pass must leave behind. */
export function passKind(code: string, whole: number[][]): string | undefined {
  const [first] = whole;
  if (!first || first.length < 5) return undefined;
  const passes = (next: (a: number[], k: number) => number[] | undefined) => {
    const all: number[][] = [];
    for (let a = next(first, 0); a; a = next(a, all.length)) all.push(a);
    return distinct(all);
  };
  // sorted by the last digit, then by the one before it
  const digits = String(Math.max(...first)).length;
  if (/%\s*(10|base|radix)\b/i.test(code) && first.every((v) => Number.isInteger(v) && v >= 0)) {
    // the copy a pass writes to is first seen when one pass is done
    for (const from of [0, 1]) {
      const radix = passes((a, k) => (k + from < digits ? [...a].sort((x, y) => (Math.floor(x / 10 ** (k + from)) % 10) - (Math.floor(y / 10 ** (k + from)) % 10)) : undefined));
      // calls in a loop written on one line are stepped into only once
      const shown = /\*\s*=?\s*(10|base|radix)\b/i.test(code) ? [radix[0], radix.at(-1)!] : radix;
      if (radix.length >= 2 && follows(whole, shown)) return "Radix sort";
    }
  }
  // sorted in blocks of 2, then of 4, and so on
  if (!/\b(\w+)\s*(\*=\s*2|<<=\s*1|\+=\s*\1|=\s*(2\s*\*\s*\1|\1\s*(\*\s*2|<<\s*1|\+\s*\1)))\s*[;)]/.test(code)) return undefined;
  const blocks = passes((a, k) => (2 ** k < a.length ? a.flatMap((_, i) => (i % 2 ** (k + 1) ? [] : a.slice(i, i + 2 ** (k + 1)).sort((x, y) => x - y))) : undefined));
  if (blocks.length >= 2 && follows(whole, blocks)) return "Merge sort";
  return undefined;
}

/** Sorted by how many there are of each value, or with a shrinking gap. */
export function sortKind(code: string, shots: Snapshot[], names: string[], first: Item[]): string | undefined {
  const tally = (v: number) => first.filter((x) => x === v).length;
  const counts = names.some((n) => shots.some(({ vars }) => {
    const c = numbers(vars.get(n));
    const values = first as number[];
    // cell 0 counts the value 0, or the smallest value there is
    return c !== undefined && [0, Math.min(...values), 97, 65].some((low) =>
      values.every((v) => v - low >= 0 && v - low < c.length) && c.every((v, i) => v === tally(i + low)));
  }));
  if (counts) return "Counting sort";
  // the library keeps the heap; its top goes behind it, again and again
  if (/\bsort_heap\s*\(/.test(code) || (/\bpop_heap\s*\(/.test(code) && !/\bpop_back\b/.test(code))) return "Heap sort";
  for (const m of code.matchAll(/\[\s*\w+\s*[-+]\s*(\w+)\s*\]/g)) {
    const every = distinct(shots.flatMap(({ vars }) => number(vars.get(m[1])) ?? []));
    const gaps = every.slice(every.lastIndexOf(Math.max(...every))); // the first gap may be worked out by growing
    // a shell sort walks back by the gap, a comb sort only swaps once over it
    const back = new RegExp(`-=?\\s*${m[1]}\\b`).test(code.replace(new RegExp(`(size\\s*\\(\\s*\\)|<[^;]*)\\s*-\\s*${m[1]}\\b`, "g"), ""));
    if (gaps.length >= 2 && gaps[0] > 1 && gaps.includes(1) && falling(gaps)) return back ? "Shell sort" : "Comb sort";
  }
  return undefined;
}
