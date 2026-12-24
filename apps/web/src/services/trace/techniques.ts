// Techniques with one tell-tale step. Each rule names that step, wants it to
// have run, and where the values can show it, checks them too.
import { distinct, falling, follows, number, numbers, rising, same, sequence } from "./recognize";
import { intervals, type Run } from "./patterns";

export function techniques({ code, shots, names, states, together, linesWith, recursive, add }: Run) {
  const ran = (at: number[], times = 1) => at.length > 0 && shots.filter((s) => at.includes(s.line)).length >= times;
  const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s*");
  const scalars = names.filter((n) => number(states(n).at(-1)) !== undefined);
  const values = (n: string) => states(n).flatMap((s) => number(s) ?? []);

  // ── strings ───────────────────────────────────────────────────────────────
  // two places that start together and walk apart while their letters match
  for (const m of code.matchAll(/\b(\w+)\s*\[\s*(\w+)\s*\]\s*==\s*\1\s*\[\s*(\w+)\s*\]/g)) {
    if (!/\b(while|for)\b[^{;]*(;[^;]*)?$/.test(code.slice(0, m.index))) continue; // the walk goes on only while they match
    for (const [l, r] of [[m[2], m[3]], [m[3], m[2]]]) {
      const down = linesWith(new RegExp(`\\b${l}\\s*--|--\\s*${l}\\b|\\b${l}\\s*-=\\s*1\\b`));
      const up = linesWith(new RegExp(`\\b${r}\\s*\\+\\+|\\+\\+\\s*${r}\\b|\\b${r}\\s*\\+=\\s*1\\b`));
      const bounded = new RegExp(`\\b${l}\\s*>=\\s*0|\\b0\\s*<=\\s*${l}\\b|\\b${l}\\s*>\\s*-\\s*1`).test(code);
      const pairs = together(l, r);
      const apart = pairs.filter(([a, b], k) => k > 0 && a <= pairs[k - 1][0] && b >= pairs[k - 1][1] && b - a > pairs[k - 1][1] - pairs[k - 1][0]).length;
      if (l !== r && bounded && ran(down) && ran(up) && apart >= 2) {
        add({ id: "expand-centre", name: "Expand around the centre", why: `\`${l}\` and \`${r}\` start in the middle and move apart while \`${m[1]}\` reads the same both ways`, lines: [...new Set([...linesWith(new RegExp(esc(m[0]))), ...down, ...up])], variables: [m[1], l, r] });
      }
    }
  }
  // how much of the start of the word begins again at each place
  for (const name of names) {
    const last = numbers(states(name).at(-1));
    const word = last && last.length >= 4 && names.map((n) => ({ n, w: sequence(states(n).at(-1)) })).find(({ n, w }) => {
      if (n === name || w?.length !== last.length) return false;
      const z = w.map((_, i) => { let k = 0; while (i + k < w.length && w[k] === w[i + k]) k++; return k; });
      return z.slice(1).filter((v) => v > 0).length >= 2 && same(z.slice(1), last.slice(1));
    });
    if (word) add({ id: "z-function", name: "Z-function", why: `\`${name}\` says how much of the start of \`${word.n}\` begins again at each place`, lines: linesWith(new RegExp(`\\b${name}\\s*\\[`)).slice(0, 8), variables: [name, word.n] });
  }
  // a number stands for a stretch of text: times the base, plus the next letter
  for (const m of code.matchAll(/\b(\w+)\s*(?:\[[^\]]*\]\s*)?=(?!=)([^;]*\b\1\b[^;]*\*[^;]*\b\w+\s*\[[^\]]*\][^;]*%[^;]*);/g)) {
    const [, hash, value] = m;
    const text = [...value.matchAll(/\b(\w+)\s*\[/g)].map((t) => t[1]).find((t) => t !== hash && names.some((n) => n === t && states(n).some((s) => s.kind === "scalar" && typeof s.value === "string")));
    const at = linesWith(new RegExp(`\\b${hash}\\s*(\\[[^\\]]*\\]\\s*)?=(?!=).*[*%]`));
    // one letter goes out, or the sum up to one place is taken from another
    const rolls = new RegExp(`\\b${hash}\\s*-[^;]*\\b${text}\\s*\\[|\\b${hash}\\s*\\[[^\\]]*\\]\\s*-[^;]*\\b${hash}\\s*\\[|\\b${hash}\\s*-=[^;]*\\b${text}\\s*\\[`).test(code);
    if (text && rolls && ran(at, 2)) {
      add({ id: "rolling-hash", name: "Rolling hash (Rabin-Karp)", why: `\`${hash}\` is a number for a stretch of \`${text}\`, updated without reading it all again`, lines: at, variables: [hash, text] });
    }
  }

  // ── heaps and ranges ──────────────────────────────────────────────────────
  // the two smallest leave the heap and their sum goes in
  for (const heap of names) {
    const sorted = new RegExp(`\\bmultiset\\b[^;]*\\b${heap}\\b`);
    const lists = distinct(states(heap).flatMap((s) => ((s.kind === "seq" && s.as === "heap") || (s.kind === "set" && sorted.test(code)) ? [s.items] : [])));
    const push = linesWith(new RegExp(`\\b${heap}\\s*\\.\\s*(push|emplace|insert)\\s*\\(`));
    // a node that joins two others may be made on a line of its own
    const sums = code.split("\n").some((l) => /\b(\w+)\s*(?:->\s*(\w+)\s*)?\+\s*(?!\1\b)\w+\s*(?:->\s*\2\b)?/.test(l.replace(/\+\+/g, "")) && new RegExp(`\\b${heap}\\s*\\.\\s*(push|emplace|insert)|\\bnew\\b|=`).test(l));
    const joins = lists.filter((l, k) => k >= 2 && l.length === lists[k - 1].length + 1 && lists[k - 1].length === lists[k - 2].length - 1 && lists[k - 3]?.length === l.length + 1);
    // a pair or tuple counts by its first number, the cost it is ordered by
    const total = (k: number) => lists[k].reduce((a: number, v) => a + Number(String(v).match(/-?\d+(\.\d+)?/)?.[0] ?? 0), 0);
    const kept = lists.every((l, k) => k < 3 || !joins.includes(l) || total(k) === total(k - 3));
    if (joins.length >= 2 && sums && kept && ran(push, 2)) {
      const tree = shots.some((s) => Object.values(s.nodes).some((n) => n.tree));
      add({ id: "huffman", name: tree ? "Huffman coding" : "Huffman merging", why: `the two smallest of \`${heap}\` are taken out and their sum goes back in`, lines: linesWith(new RegExp(`\\b${heap}\\s*\\.\\s*(push|emplace|top|pop|insert|erase|begin)`)), variables: [heap] });
    }
  }
  // ranges in order of their end; each one that starts late enough is taken
  for (const name of names) {
    const rows = intervals(states(name).at(-1));
    if (!rows || rows.length < 4 || !rising(rows.map(([, b]) => b))) continue;
    const ends: number[] = [];
    for (const [a, b] of rows) if (!ends.length || a >= ends.at(-1)!) ends.push(b);
    const last = ends.length >= 2 && ends.length < rows.length && scalars.find((n) => follows(values(n), ends) && distinct(values(n)).length <= ends.length + 1);
    if (last) {
      add({ id: "interval-scheduling", name: "Interval scheduling", why: `\`${name}\` is in order of ends, and a range is taken when it starts after \`${last}\`, the end of the last one taken`, lines: linesWith(new RegExp(`\\b${last}\\b`)), variables: [name, last] });
    }
  }
  // a change is written where a range starts and taken back after its end
  for (const m of code.matchAll(/\b(\w+)\s*\[([^;=]*)\]\s*(\+\+|\+=\s*([^;]+));/g)) {
    const [, diff, , , by] = m;
    const off = new RegExp(`\\b${diff}\\s*\\[[^;=]*\\]\\s*(${by ? `-=\\s*${esc(by.trim())}\\s*;` : "--"})`);
    const run = new RegExp(`\\b(\\w+)\\s*\\+=\\s*${diff}\\s*\\[|\\b${diff}\\s*\\[\\s*(\\w+)\\s*\\]\\s*\\+=\\s*${diff}\\s*\\[\\s*\\2\\s*-\\s*1|=[^;]*\\w+\\s*\\+\\s*${diff}\\s*\\[|\\bpartial_sum\\s*\\([^;]*\\b${diff}\\b|:\\s*${diff}\\s*\\)`);
    const at = [...linesWith(new RegExp(esc(m[0]))), ...linesWith(off)];
    // both in a row: the same range
    const near = at.some((l) => linesWith(off).some((o) => Math.abs(o - l) <= 2 && linesWith(new RegExp(esc(m[0]))).includes(l)));
    const sums = linesWith(run);
    const table = states(diff).flatMap((s) => (s.kind === "seq" ? [s.items.map(Number)] : s.kind === "map" ? [s.pairs.map((p) => Number(p.value))] : []));
    // over every cell the changes cancel out, unless one falls off the end
    if (near && ran(at, 2) && ran(sums) && Math.max(...sums) > Math.max(...at) && table.some((t) => t.some((v) => v < 0))) {
      add({ id: "difference-array", name: "Difference array", why: `\`${diff}\` holds only where a value changes; adding up its cells gives the values`, lines: [...new Set([...at, ...sums])], variables: [diff] });
    }
  }

  // ── caches ────────────────────────────────────────────────────────────────
  // a list in order of use, and a map to find a place in it
  const place = code.match(/map\s*<[^;]*\blist\s*<[^;]*>\s*::\s*iterator\s*>\s*(\w+)/);
  const own = code.match(/map\s*<\s*\w+\s*,\s*(\w+)\s*\*\s*>\s*(\w+)/);
  const evicts = linesWith(/\.\s*size\s*\(\s*\)\s*(==|>=?)\s*\w+/);
  const linked = own && new RegExp(`\\bstruct\\s+${own[1]}\\b|\\bclass\\s+${own[1]}\\b`).test(code) && /\bprev\b/.test(code) && /->\s*next\s*->\s*prev\s*=|->\s*prev\s*->\s*next\s*=/.test(code);
  const used = linesWith(/\bsplice\s*\(|\bpush_front\s*\(|\bemplace_front\s*\(|->\s*(next|prev)\s*->\s*(next|prev)\s*=/);
  if ((place || linked) && ran(evicts) && ran(used, 2) && /\berase\s*\(/.test(code)) {
    const map = place?.[1] ?? own![2];
    add({ id: "lru-cache", name: "LRU cache", why: `\`${map}\` finds an entry at once, and a list keeps the entries in order of use, so the oldest can go`, lines: [...new Set([...used, ...evicts])], variables: [map] });
  }

  // ── bits and numbers ──────────────────────────────────────────────────────
  // every number below 2^n is a choice of the n items
  for (const m of code.matchAll(/\b(\w+)\s*(?:<|!=)\s*(?:\(\s*)?(?:1\w*\s*<<|\w+\s*;)/g)) {
    const mask = m[1];
    const all = distinct(values(mask));
    const tests = linesWith(new RegExp(`\\b${mask}\\s*&\\s*\\(?\\s*1\\w*\\s*<<|\\(?\\b${mask}\\s*>>\\s*\\w+\\s*\\)?\\s*(&|%)|\\b1\\w*\\s*<<\\s*\\w+\\s*\\)?\\s*&\\s*${mask}\\b`));
    if (/\b1\w*\s*<</.test(code) && all.length >= 4 && all.every((v, k) => k === 0 || v === all[k - 1] + 1) && all[0] <= 1 && ran(tests, 4)) {
      add({ id: "bitmask-subsets", name: "Subsets as bit masks", why: `each value of \`${mask}\` is one subset: bit i says whether item i is in it`, lines: [...new Set([...linesWith(new RegExp(esc(m[0]))), ...tests])], variables: [mask] });
    }
  }
  // equal values cancel out
  for (const m of code.matchAll(/\b(\w+)\s*(?:\^=|=\s*\1\s*\^)/g)) {
    const array = names.find((n) => {
      const a = numbers(states(n).at(-1));
      if (!a || !a.every((v) => Number.isInteger(v))) return false;
      const total = a.reduce((x, v) => x ^ v, 0);
      const upTo = (k: number) => Array.from({ length: k + 1 }, (_, i) => i).reduce((x, v) => x ^ v, 0);
      // or with every number that should be there
      const wanted = new Set(a).size < a.length ? [total] : [total ^ upTo(a.length), total ^ upTo(a.length + 1)];
      return wanted.includes(values(m[1]).at(-1)!) && distinct(values(m[1])).length >= 2;
    });
    const at = linesWith(new RegExp(esc(m[0])));
    // a swap by exclusive or, and flags flipped, do not run over the values
    if (array && ran(at) && new RegExp(`:\\s*${array}\\s*\\)|\\b${array}\\s*\\[`).test(code)) {
      add({ id: "xor", name: "Exclusive or of all values", why: `values of \`${array}\` that appear twice cancel out in \`${m[1]}\``, lines: at, variables: [m[1], array] });
    }
  }
  // a divisor is taken out as often as it fits, then the next one is tried
  for (const m of code.matchAll(/\b(\w+)\s*%\s*(\w+)\s*==\s*0/g)) {
    const [, n, p] = m;
    const divides = linesWith(new RegExp(`\\b${n}\\s*(/=\\s*${p}\\b|=\\s*${n}\\s*/\\s*${p}\\b)`));
    const left = distinct(together(n, p));
    const taken = left.filter(([a, b], k) => k > 0 && b === left[k - 1][1] && a * b === left[k - 1][0]).length;
    if (/^\d+$/.test(p) || !ran(divides, 2) || taken < 2 || !rising(left.map(([, b]) => b)) || !falling(left.map(([a]) => a)) || new Set(left.map(([, b]) => b)).size < 2) continue;
    add({ id: "prime-factors", name: "Prime factors by trial division", why: `\`${n}\` is divided by \`${p}\` as often as it goes, then \`${p}\` moves on`, lines: [...new Set([...linesWith(new RegExp(esc(m[0]))), ...divides])], variables: [n, p] });
  }

  // ── tables of doubled steps ───────────────────────────────────────────────
  const jump = code.match(/\b(\w+)\s*\[\s*(\w+)\s*\]\s*\[\s*(\w+)\s*\]\s*=(?!=)\s*\1\s*\[\s*\2\s*-\s*1\s*\]\s*\[\s*\1\s*\[\s*\2\s*-\s*1\s*\]\s*\[\s*\3\s*\]\s*\]/) ??
    code.match(/\b(\w+)\s*\[\s*(\w+)\s*\]\s*\[\s*(\w+)\s*\]\s*=(?!=)\s*\1\s*\[\s*\1\s*\[\s*\2\s*\]\s*\[\s*\3\s*-\s*1\s*\]\s*\]\s*\[\s*\3\s*-\s*1\s*\]/);
  if (jump && ran(linesWith(new RegExp(`\\b${jump[1]}\\s*\\[`)), 2)) {
    add({ id: "binary-lifting", name: "Binary lifting", why: `\`${jump[1]}\` says where 1, 2, 4, 8 steps lead: twice a jump is a jump from where the first one ends`, lines: linesWith(new RegExp(`\\b${jump[1]}\\s*\\[`)).slice(0, 8), variables: [jump[1]] });
  }
  const half = code.match(/\b(\w+)\s*((?:\[[^\]]*\]\s*){2})=(?!=)[^;]*\b\1\s*\[[^;]*\b\1\s*\[[^;]*(?:1\s*<<\s*\(?\s*\w+\s*-\s*1|1\s*<<\s*\w+\s*>>\s*1|<<\s*\(\s*\w+\s*-\s*1)/);
  if (half && !jump && ran(linesWith(new RegExp(`\\b${half[1]}\\s*\\[`)), 2) && states(half[1]).some((s) => s.kind === "matrix")) {
    add({ id: "sparse-table", name: "Sparse table", why: `\`${half[1]}\` answers every range of length 1, 2, 4, 8, each made from two halves`, lines: linesWith(new RegExp(`\\b${half[1]}\\s*\\[`)).slice(0, 8), variables: [half[1]] });
  }

  // ── graphs ────────────────────────────────────────────────────────────────
  // what flows one way can be taken back the other way
  const cell = "((?:\\[(?:[^\\[\\]]|\\[[^\\]]*\\])*\\]\\s*){2})";
  for (const m of code.matchAll(new RegExp(`\\b(\\w+)\\s*${cell}-=\\s*([^;]+);`, "g"))) {
    const [u, v] = [...m[2].matchAll(/\[((?:[^[\]]|\[[^\]]*\])*)\]/g)].map((x) => x[1].trim());
    const back = new RegExp(`\\b${m[1]}\\s*\\[\\s*${esc(v)}\\s*\\]\\s*\\[\\s*${esc(u)}\\s*\\]\\s*\\+=\\s*${esc(m[3].trim())}\\s*;`);
    const at = [...linesWith(new RegExp(esc(m[0]))), ...linesWith(back)];
    if (u !== v && back.test(code) && ran(at, 3)) {
      add({ id: "max-flow", name: "Maximum flow", why: `each path found takes from \`${m[1]}\` one way and gives it back the other way`, lines: at, variables: [m[1]] });
    }
  }
  const edge = code.match(/\b(\w+)\s*\[\s*(\w+)\s*\]\s*\.\s*(\w+)\s*-=\s*(\w+)\s*;\s*\1\s*\[\s*\2\s*\^\s*1\s*\]\s*\.\s*\3\s*\+=\s*\4\s*;/) ??
    code.match(/\b(\w+)\s*\[\s*(\w+)\s*\]\s*\.\s*(\w+)\s*\+=\s*(\w+)\s*;\s*\1\s*\[\s*\2\s*\^\s*1\s*\]\s*\.\s*\3\s*-=\s*\4\s*;/);
  if (edge) {
    const at = linesWith(new RegExp(`\\b${edge[1]}\\s*\\[\\s*${edge[2]}\\s*(\\^\\s*1\\s*)?\\]\\s*\\.\\s*${edge[3]}\\s*[-+]=`));
    if (ran(at, 3)) add({ id: "max-flow", name: "Maximum flow", why: `each path found takes from an edge of \`${edge[1]}\` and gives it to the edge back`, lines: at, variables: [edge[1]] });
  }
  // the heap is in order of the cost so far plus a guess of what is left
  for (const m of code.matchAll(/\b(\w+)\s*\+\s*(\w+)\s*\(/g)) {
    const [, g, guess] = m;
    const cost = code.match(new RegExp(`\\b(\\w+)\\s*(?:\\[[^;=]*\\]|\\.\\s*\\w+)\\s*=\\s*${g}\\s*[;,]`));
    const sum = new RegExp(`\\b(?:push|emplace|insert)\\s*\\([^;]*\\b${g}\\s*\\+\\s*${guess}\\s*\\(`);
    const named = code.match(new RegExp(`\\b(\\w+)\\s*=\\s*${g}\\s*\\+\\s*${guess}\\s*\\(`));
    const at = linesWith(new RegExp(`\\b${g}\\s*\\+\\s*${guess}\\s*\\(`));
    const queued = sum.test(code) || (named && new RegExp(`\\b(?:push|emplace|insert)\\s*\\([^;]*\\b${named[1]}\\b`).test(code));
    if (cost && queued && /^(?!max$|min$|abs$)/.test(guess) && ran(at, 3) && shots.some((s) => [...s.vars.values()].some((v) => v.kind === "seq" && v.as === "heap" || v.kind === "set"))) {
      add({ id: "a-star", name: "A* search", why: `the next node has the least cost so far plus \`${guess}\`, a guess of what is left`, lines: at, variables: [cost[1]] });
    }
  }

  // ── recursion ─────────────────────────────────────────────────────────────
  // all but the largest disc go aside, and back on top, with the pegs changed round
  if (recursive) {
    for (const [, fn, params] of code.matchAll(/\b\w+[\s&*]+(\w+)\s*\(([^(){};]*)\)\s*\{/g)) {
      const own = params.split(",").map((p) => p.match(/(\w+)\s*$/)?.[1] ?? "");
      const calls = [...code.matchAll(new RegExp(`\\b${fn}\\s*\\(([^(){};]*)\\)`, "g"))].map((c) => c[1].split(",").map((x) => x.trim())).filter((c) => c.length === own.length);
      const n = own.findIndex((p) => calls.filter((c) => c.some((x) => new RegExp(`^${p}\\s*-\\s*1$`).test(x))).length === 2);
      if (own.length < 4 || n < 0) continue;
      const smaller = calls.filter((c) => new RegExp(`^${own[n]}\\s*-\\s*1$`).test(c[n]));
      const pegs = own.filter((_, i) => i !== n);
      const turned = smaller.map((c) => c.filter((_, i) => i !== n));
      const orders = turned.every((t) => !same(t, pegs) && same([...t].sort(), [...pegs].sort()));
      const at = linesWith(new RegExp(`\\b${fn}\\s*\\([^;]*-\\s*1\\b[^;]*\\)\\s*;`));
      if (smaller.length === 2 && orders && !same(turned[0], turned[1]) && ran(at, 3)) {
        add({ id: "hanoi", name: "Towers of Hanoi", why: `all but one go to the spare place, one moves, and the rest follow`, lines: at, variables: pegs });
      }
    }
  }
}
