// Techniques with one tell-tale step. Each rule names that step, wants it to
// have run, and where the values can show it, checks them too.
import { distinct, falling, follows, number, numbers, rising, same, sequence, stops } from "./recognize";
import { intervals, type Run } from "./patterns";

export function techniques({ code, shots, names, states, together, linesWith, recursive, add }: Run) {
  const ran = (at: number[], times = 1) => at.length > 0 && stops(code.split("\n"), shots, at) >= times;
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
  // how far each place reads the same both ways, with the mirrored place as a start
  for (const name of names) {
    const last = numbers(states(name).at(-1));
    const word = last && last.length >= 5 && names.map((n) => ({ n, w: sequence(states(n).at(-1)) })).find(({ n, w }) => {
      if (n === name || w?.length !== last.length) return false;
      const reach = w.map((_, i) => { let k = 0; while (i - k > 0 && i + k + 1 < w.length && w[i - k - 1] === w[i + k + 1]) k++; return k; }).slice(1, -1);
      return new Set(reach).size >= 3 && [0, 1].some((own) => same(reach.map((v) => v + own), last.slice(1, -1)));
    });
    const mirror = linesWith(new RegExp(`\\b${name}\\s*\\[[^\\]]*-\\s*\\w+\\s*\\]`));
    if (word && ran(mirror, 2)) add({ id: "manacher", name: "Manacher's longest palindrome", why: `\`${name}\` says how far \`${word.n}\` reads the same both ways from each place, starting from its mirror image`, lines: linesWith(new RegExp(`\\b${name}\\s*\\[`)).slice(0, 8), variables: [name, word.n] });
  }
  // a table with a row for each node and a cell for each letter
  for (const m of code.matchAll(/\b(\w+)\s*\[\s*(\w+)\s*\]\s*\[[^\]]*(?:-\s*(?:'\w'\s*)?|&\s*1\s*|>>\s*\w+\s*)\]/g)) {
    const [, table, node] = m;
    const cell = `${table}\\s*\\[\\s*${node}\\s*\\]\\s*\\[[^;=]*?\\]`;
    const via = [...code.matchAll(new RegExp(`\\b(\\w+)\\s*=\\s*${cell}\\s*;`, "g"))].map((x) => x[1]);
    const down = linesWith(new RegExp(`\\b${node}\\s*=\\s*(?:${[table + "\\s*\\[", ...via.map((v) => `${v}\\b`)].join("|")})`));
    // a new node gets the next number
    const made = new RegExp(`(?:${[cell, ...via.map((v) => `\\b${v}`)].join("|")})\\s*=\\s*(?:\\+\\+\\s*\\w+|\\w+\\s*\\+\\+|[^;]*size\\s*\\()`).test(code);
    if (made && ran(down, 3)) {
      add({ id: "trie", name: "Trie", why: `each row of \`${table}\` is a node with a cell for each letter, so words share their beginnings`, lines: [...new Set([...linesWith(new RegExp(`\\b${table}\\s*\\[`)), ...down])], variables: [table, node] });
    }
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
  // the lower half in one heap and the upper half in the other, evened out
  const heaps = names.filter((n) => states(n).some((s) => s.kind === "seq" && s.as === "heap" && s.items.length));
  for (const low of heaps) {
    for (const high of heaps) {
      if (low >= high) continue;
      const moves = [[low, high], [high, low]].map(([a, b]) => linesWith(new RegExp(`\\b${a}\\s*\\.\\s*(?:push|emplace)\\s*\\(\\s*${b}\\s*\\.\\s*top\\b`)));
      const sizes = shots.flatMap(({ vars }) => { const [a, b] = [vars.get(low), vars.get(high)]; return a?.kind === "seq" && b?.kind === "seq" ? [[a.items.length, b.items.length]] : []; });
      const last = [low, high].map((n) => (states(n).findLast((s) => s.kind === "seq" && s.items.length) as { items: unknown[] } | undefined)?.items.map(Number) ?? []);
      const apart = Math.max(...last[0]) <= Math.min(...last[1]) || Math.max(...last[1]) <= Math.min(...last[0]);
      if (moves.every((at) => at.length) && ran(moves.flat()) && apart && sizes.every(([a, b]) => Math.abs(a - b) <= 2) && sizes.some(([a, b]) => a + b >= 4)) {
        add({ id: "two-heaps", name: "Two heaps (running median)", why: `\`${low}\` and \`${high}\` each hold one half of the values and are kept the same size, so the middle is on top`, lines: moves.flat(), variables: [low, high] });
      }
    }
  }
  // ranges in order of their end; each one that starts late enough is taken
  for (const name of names) {
    const rows = intervals(states(name).at(-1));
    if (!rows || rows.length < 4 || !rising(rows.map(([, b]) => b))) continue;
    const ends: number[] = [];
    for (const [a, b] of rows) if (!ends.length || a >= ends.at(-1)!) ends.push(b);
    const last = ends.length >= 2 && ends.length < rows.length && scalars.find((n) => new RegExp(`[^<>-][<>]=?\\s*${n}\\b|\\b${n}\\s*[<>](?![<>])`).test(code) && follows(values(n), ends) && distinct(values(n)).length <= ends.length + 1);
    if (last) {
      add({ id: "interval-scheduling", name: "Interval scheduling", why: `\`${name}\` is in order of ends, and a range is taken when it starts after \`${last}\`, the end of the last one taken`, lines: linesWith(new RegExp(`\\b${last}\\b`)), variables: [name, last] });
    }
  }
  // ranges in order of their start; the heap knows which one ends first
  for (const name of names) {
    const rows = intervals(states(name).at(-1));
    if (!rows || rows.length < 3 || !rising(rows.map(([a]) => a))) continue;
    const ends = rows.map(([, b]) => b);
    const heap = heaps.find((h) => states(h).every((s) => s.kind === "seq" && s.items.every((v) => ends.includes(Number(v)))) && new RegExp(`\\b(while|if)\\b[^;]*\\b${h}\\s*\\.\\s*top\\s*\\(\\s*\\)\\s*[<>]|[<>]=?\\s*${h}\\s*\\.\\s*top\\b`).test(code));
    const at = heap ? linesWith(new RegExp(`\\b${heap}\\s*\\.\\s*(push|emplace|pop|top)\\b`)) : [];
    if (heap && ran(at, 3) && states(heap).some((s) => s.kind === "seq" && s.items.length >= 2)) {
      add({ id: "meeting-rooms", name: "Overlapping ranges with a heap", why: `\`${name}\` is in order of starts, and \`${heap}\` holds the ends of ranges still open, the first to end on top`, lines: at, variables: [name, heap] });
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
  // each cell from the end changes places with a random one not after it
  const pick = code.match(/\b(\w+)\s*=\s*[^;]*%\s*\(\s*(\w+)\s*\+\s*1\s*\)|\buniform_int_distribution\b[^;]*?\b(\w+)\s*[({]\s*0\s*,\s*(\w+)\s*[)}]/);
  if (pick && /\b(s?rand|random_device|mt19937(_64)?|default_random_engine)\b/.test(code)) {
    const i = pick[2] ?? pick[4];
    const at = linesWith(new RegExp(`\\bswap\\s*\\(\\s*\\w+\\s*\\[\\s*${i}\\s*\\]\\s*,|\\bswap\\s*\\([^;]*,\\s*\\w+\\s*\\[\\s*${i}\\s*\\]\\s*\\)`));
    if (ran(at, 3) || (ran(at) && at.some((l) => /\bfor\b/.test(code.split("\n")[l - 1])))) {
      add({ id: "shuffle", name: "Fisher-Yates shuffle", why: `each cell \`${i}\` changes places with a random one that is not settled yet`, lines: at, variables: [i] });
    }
  }
  // a few running answers, each made from the others of the step before
  {
    const inner = code.replace(/\/\/.*/g, "");
    const sets = [...inner.matchAll(/\b(\w+)\s*=(?!=)\s*((?:[^;,(){}]|\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\))+)(?=[;,])/g)].map((m) => ({ to: m[1], value: m[2] })).filter(({ to }) => scalars.includes(to));
    const uses = new Map(scalars.map((s) => [s, new Set(sets.filter(({ to }) => to === s).flatMap(({ value }) => [...value.replace(/\[[^\]]*\]/g, "").matchAll(/\b[A-Za-z_]\w*\b/g)].map((x) => x[0])).filter((n) => scalars.includes(n)))]));
    const reach = (from: string) => { const seen = new Set<string>(); const go = (n: string) => uses.get(n)?.forEach((k) => { if (!seen.has(k)) { seen.add(k); go(k); } }); go(from); return seen; };
    const circle = (n: string) => [...reach(n)].filter((k) => reach(k).has(n));
    const best = sets.filter(({ to, value }) => {
      const ring = circle(to);
      const choice = value.match(/\b(?:max|min)\s*(?:<\w+>\s*)?\(((?:[^(),]|\([^()]*\))*),(.*)\)/);
      const one = `\\b(?:${ring.join("|") || "$^"})\\b`;
      const made = sets.filter((s) => ring.includes(s.to)).map((s) => s.value);
      // a choice between two of the answers, one of them with this step's value
      // added; two bounds and their middle go round in a circle as well
      return ring.length >= 2 && choice && [choice[1], choice[2]].every((side) => new RegExp(one).test(side)) &&
        made.some((v) => new RegExp(`${one}\\s*[+-]|[+-]\\s*${one}|[+-]\\s*(?:std::)?(?:max|min)\\s*\\([^;]*${one}|\\b(?:max|min)\\s*\\([^;]*${one}[^;()]*\\)\\s*[+-]`).test(v)) && !made.some((v) => /\/\s*2|>>\s*1/.test(v));
    });
    const at = linesWith(new RegExp(`\\b(${best.map(({ to }) => to).join("|") || "$^"})\\s*=(?!=).*\\b(max|min)\\b`));
    if (best.length && ran(at, 3)) {
      const others = [...new Set(best.flatMap(({ to }) => circle(to)))];
      add({ id: "dp", name: "Dynamic programming (a few running answers)", why: `${others.map((n) => `\`${n}\``).join(", ")} are the best so far in each case, made from those of the step before`, lines: at, variables: others });
    }
  }
  // the answers for the last two places, each counted in only when a test allows it
  for (const m of code.matchAll(/\b(\w+)\s*=\s*(\w+)\s*;\s*\2\s*=\s*(\w+)\s*;/g)) {
    const [, older, last, now] = m;
    const adds = (v: string) => linesWith(new RegExp(`\\bif\\b.*\\b${now}\\s*(\\+=|=\\s*${now}\\s*\\+)\\s*${v}\\b`));
    const at = linesWith(new RegExp(`\\b${last}\\s*=\\s*${now}\\s*;`));
    if (adds(older).length && adds(last).length && ran(at, 3)) {
      add({ id: "dp", name: "Dynamic programming (a few running answers)", why: `\`${now}\` is made from \`${last}\` and \`${older}\`, the answers one and two places back`, lines: [...adds(last), ...adds(older), ...at], variables: [now, last, older] });
    }
  }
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
  // edges from light to heavy, each kept if it joins two groups
  const groups = names.find((n) => states(n).some((s) => { const a = numbers(s); return a?.every((v, i) => v === i) || a?.every((v) => v === -1); }) && new RegExp(`\\b${n}\\s*\\[\\s*${n}\\s*\\[|\\b(\\w+)\\s*=\\s*${n}\\s*\\[\\s*\\1\\s*\\]|\\b${n}\\s*\\[\\s*(\\w+)\\s*\\]\\s*[!=]=\\s*\\2\\b|=\\s*\\w+\\s*\\(\\s*${n}\\s*\\[`).test(code));
  const edges = groups && names.find((n) => {
    const s = states(n).at(-1);
    const parts = (v: unknown) => (String(v).match(/-?\d+/g) ?? []).map(Number);
    const heap = states(n).flatMap((x) => (x.kind === "seq" && x.as === "heap" ? [x.items.map(String)] : []));
    // a map or set is in order by itself; a heap hands its edges out in order
    const rows = heap.length ? heap.flatMap((a, k) => (k && a.length < heap[k - 1].length ? heap[k - 1].filter((v) => !a.includes(v)).slice(0, 1).map((v) => parts(v).map(Math.abs)) : []))
      : s?.kind === "matrix" ? s.rows.map((r) => r.map(Number)) : s?.kind === "seq" || s?.kind === "set" ? s.items.map(parts) : s?.kind === "map" ? s.pairs.map((p) => [...parts(p.key), ...parts(p.value)]) : [];
    const size = numbers(states(groups).at(-1))?.length ?? 0;
    return rows.length >= 3 && rows.every((r) => r.length === 3) && [0, 2].some((w) => rising(rows.map((r) => r[w])) && rows.every((r) => r.every((v, k) => k === w || (v >= 0 && v < size && Number.isInteger(v)))));
  });
  if (edges) {
    const sum = linesWith(/\b\w+\s*\+=/);
    if (ran(sum) && states(groups!).length >= 3 && /(\b|_)sort\s*\(|\b(multi)?(map|set)\s*<|\bpriority_queue\b/.test(code)) {
      add({ id: "kruskal", name: "Kruskal's minimum spanning tree", why: `\`${edges}\` goes from light to heavy, and an edge is kept when \`${groups}\` says its ends are not joined yet`, lines: linesWith(new RegExp(`\\b${edges}\\b|\\b${groups}\\s*\\[`)).slice(0, 8), variables: [edges, groups] });
    }
  }
  // one search lists nodes as they finish, another walks every edge backwards
  if (recursive) {
    const lists = names.flatMap((n) => { const s = states(n).at(-1); return s?.kind === "matrix" && s.rows.length >= 4 && s.rows.flat().every((v) => Number.isInteger(v) && Number(v) < s.rows.length) ? [{ n, edges: s.rows.flatMap((r, u) => r.map((v) => [u, Number(v)])) }] : []; });
    const key = (e: number[][]) => e.map(String).sort().join(";");
    for (const { n, edges } of lists) {
      const turned = lists.find((g) => g.n !== n && edges.length >= 3 && key(g.edges.map(([u, v]) => [v, u])) === key(edges) && key(g.edges) !== key(edges));
      const order = turned && names.find((o) => states(o).some((s) => { if (s.kind !== "seq") return false; const size = (states(n).at(-1) as { rows: unknown[] }).rows.length; return s.items.length === size && new Set(s.items).size === size; }) && new RegExp(`\\b${o}\\s*\\.\\s*(push|push_back|emplace_back)\\b`).test(code));
      if (turned && order) {
        add({ id: "strong-components", name: "Kosaraju's strongly connected components", why: `\`${order}\` lists nodes as the first search leaves them; the second search follows the edges backwards in \`${turned.n}\``, lines: linesWith(new RegExp(`\\b(${order}|${turned.n})\\s*[[.]`)).slice(0, 8), variables: [order, n, turned.n] });
        break;
      }
    }
  }
  // costs kept by name: the same search, on a map
  for (const cost of names) {
    const all = states(cost).flatMap((s) => (s.kind === "map" ? [s.pairs] : []));
    if ((all.at(-1)?.length ?? 0) < 3 || !all.at(-1)!.every((p) => typeof p.key === "string" && typeof p.value === "number")) continue;
    const falls = all.every((now, k) => k === 0 || all[k - 1].every((p) => Number(now.find((q) => q.key === p.key)?.value ?? Infinity) <= Number(p.value)));
    const better = new RegExp(`(\\w+)\\s*\\+\\s*[\\w.]+\\s*<\\s*${cost}\\s*\\[|\\b${cost}\\s*\\[[^\\]]*\\]\\s*>\\s*(\\w+)\\s*\\+`);
    const open = names.find((n) => states(n).some((s) => (s.kind === "seq" && s.as === "heap") || s.kind === "set") && new RegExp(`=\\s*\\*?\\s*${n}\\s*\\.\\s*(top|begin)\\s*\\(`).test(code) && new RegExp(`\\b${n}\\s*\\.\\s*(push|emplace|insert)\\s*\\(`).test(code));
    const at = linesWith(new RegExp(`\\b${cost}\\s*\\[[^\\]]*\\]\\s*=(?!=)`));
    if (falls && open && better.test(code) && ran([...at, ...linesWith(better)], 3)) {
      add({ id: "dijkstra", name: "Dijkstra's shortest paths", why: `\`${open}\` gives the cheapest place first, and \`${cost}\` only falls`, lines: [...new Set([...linesWith(better), ...at])], variables: [cost, open] });
    }
  }
  // no order at all: every connection is tried until no cost by name falls any more
  for (const cost of names) {
    const all = states(cost).flatMap((s) => (s.kind === "map" ? [s.pairs] : []));
    if (all.length < 3 || (all.at(-1)?.length ?? 0) < 3 || !all.at(-1)!.every((p) => typeof p.value === "number")) continue;
    const falls = all.every((now, k) => k === 0 || all[k - 1].every((p) => Number(now.find((q) => q.key === p.key)?.value ?? Infinity) <= Number(p.value)));
    const cell = `\\b${cost}\\s*\\[[^\\]]*\\]`;
    const better = linesWith(new RegExp(`${cell}\\s*\\+(?!\\+)[^;<]*<\\s*${cell}|${cell}\\s*>\\s*${cell}\\s*\\+|${cell}\\s*=\\s*(?:std::)?min\\s*\\([^;]*${cell}\\s*\\+`));
    const waits = names.some((n) => states(n).some((s) => s.kind === "seq" && ["heap", "queue", "deque"].includes(s.as ?? "")));
    if (falls && !waits && !recursive && ran(better, 4)) {
      add({ id: "bellman-ford", name: "Bellman-Ford shortest paths", why: `every edge is tried in rounds, and \`${cost}\` only falls`, lines: better, variables: [cost] });
    }
  }
  // the lightest edge that leaves the group built so far is taken, again and again
  for (const group of names) {
    const inside = (v: string) => `\\b${group}\\s*(?:\\.\\s*(?:count|contains)\\s*\\(\\s*${v}\\s*\\)|\\[\\s*${v}\\s*\\])`;
    const sizes = distinct(states(group).flatMap((s) => (s.kind === "set" ? [s.items.length] : numbers(s)?.every((v) => v === 0 || v === 1) ? [numbers(s)!.filter((v) => v).length] : [])));
    const out = code.match(new RegExp(`!\\s*${inside("(\\w+)")}`));
    const from = new RegExp(`:\\s*${group}\\s*\\)|(?:&&|\\()\\s*${inside("\\w+")}`).test(code) || new RegExp(`!\\s*${inside("\\w+")}\\s*\\)\\s*continue`).test(code);
    if (!out || !from || sizes.length < 4 || !sizes.every((v, k) => k === 0 || v === sizes[k - 1] + 1)) continue;
    for (const m of code.matchAll(/([\w.]+|\w+\s*\[\s*\w+\s*\]\s*\[\s*\w+\s*\])\s*<\s*(\w+)\b/g)) {
      const [, edge, best] = m;
      const at = linesWith(new RegExp(`\\+=\\s*${best}\\b`));
      const plain = !new RegExp(`\\b${esc(edge)}\\s*=(?!=)[^;]*\\+`).test(code) && !new RegExp(`\\+\\s*${esc(edge)}\\s*<`).test(code);
      if (scalars.concat(names).includes(best) && plain && ran(at, 3) && distinct(values(best)).filter((v) => v >= 1000).length >= 3) {
        add({ id: "prim", name: "Prim's minimum spanning tree", why: `the lightest edge that leaves \`${group}\` is taken, and the node it leads to joins`, lines: [...new Set([...linesWith(new RegExp(`<\\s*${best}\\b`)), ...at])], variables: [group, best] });
      }
    }
  }
  // a taken place is freed when its holder finds another one
  const moved = recursive && code.match(/\b(\w+)\s*\(\s*(?:[^();]*,\s*)?(\w+)\s*\[\s*(\w+)\s*\][^();]*\)[^;]*\)\s*\{?[^}]*?\b\2\s*\[\s*\3\s*\]\s*=(?!=)/);
  if (moved && new RegExp(`\\b${moved[2]}\\s*\\[\\s*${moved[3]}\\s*\\]\\s*(==\\s*-\\s*1|<\\s*0|==\\s*0)|!\\s*${moved[2]}\\s*\\[\\s*${moved[3]}\\s*\\]`).test(code)) {
    const at = linesWith(new RegExp(`\\b${moved[2]}\\s*\\[\\s*${moved[3]}\\s*\\]`));
    const taken = distinct(states(moved[2]).flatMap((s) => numbers(s) ? [numbers(s)!] : []));
    if (ran(at, 3) && taken.length >= 3) {
      add({ id: "bipartite-matching", name: "Bipartite matching (augmenting paths)", why: `\`${moved[2]}\` says who holds each place; a taken one is given away when its holder can move to another`, lines: at, variables: [moved[2]] });
    }
  }
  // every edge is taken away as it is walked, and a node is listed when it has none left
  for (const m of code.matchAll(/\b(\w+)\s*\[\s*(\w+)\s*\]\s*\.\s*(?:pop|pop_back|pop_front|erase)\s*\(/g)) {
    const [, edges, at] = m;
    const left = new RegExp(`\\b(?:if|while)\\s*\\([^;{]*\\b${edges}\\s*\\[\\s*${at}\\s*\\]\\s*\\.\\s*(?:empty|size)\\s*\\(`);
    const walk = code.match(new RegExp(`\\b(\\w+)\\s*(?:\\.\\s*push_back\\s*\\(|\\+=)\\s*${at}\\s*[;)]`))?.[1];
    if (!walk || !left.test(code)) continue;
    const lines = [...linesWith(left), ...linesWith(new RegExp(`\\b${walk}\\s*(\\.\\s*push_back|\\+=)`)), ...linesWith(new RegExp(esc(m[0])))];
    const tour = Math.max(0, ...states(walk).map((s) => sequence(s)?.length ?? 0));
    const taken = shots.filter((s) => linesWith(new RegExp(esc(m[0]))).includes(s.line)).length;
    // one more node than edges, however often each node comes up
    if (tour >= 4 && Math.abs(tour - taken - 1) <= 1) {
      add({ id: "euler-path", name: "Euler path (Hierholzer)", why: `each edge in \`${edges}\` is removed as it is walked, and \`${walk}\` gets a node once it has none left`, lines, variables: [walk, edges] });
      break;
    }
  }

  // ── geometry ──────────────────────────────────────────────────────────────
  // the last corner goes while it and the one before make no turn the right way
  const difference = "\\(\\s*[\\w.\\[\\]]+\\s*-\\s*[\\w.\\[\\]]+\\s*\\)";
  if (new RegExp(`${difference}\\s*\\*\\s*${difference}\\s*(-|[<>]=?)\\s*${difference}\\s*\\*\\s*${difference}`).test(code)) {
    const corner = code.match(/\bwhile\s*\([^;{]*?\b(\w+)\s*\[\s*\1\s*\.\s*size\s*\(\s*\)\s*-\s*2\s*\][^;{]*\)\s*\{?\s*\1\s*\.\s*pop_back/) ??
      code.match(/\bwhile\s*\([^;{]*?\b(\w+)\s*\[\s*(\w+)\s*-\s*2\s*\][^;{]*\)\s*\{?\s*(?:\2\s*--|--\s*\2)/);
    const at = corner ? linesWith(new RegExp(`\\b${corner[1]}\\s*(\\[[^\\]]*-\\s*2|\\.\\s*pop_back)`)) : [];
    if (corner && ran(at, 3)) {
      add({ id: "convex-hull", name: "Convex hull", why: `the last corner of \`${corner[1]}\` is dropped while it does not make a turn the right way`, lines: at, variables: [corner[1]] });
    }
  }

  // ── searching ─────────────────────────────────────────────────────────────
  // two places a third in from each end; the worse one becomes the new end
  const thirds = [...code.matchAll(/\b(\w+)\s*=\s*([^;,=]*\/\s*3(?:\.0*)?)\b/g)].map((m) => ({ mid: m[1], of: m[2] }));
  if (thirds.length >= 2) {
    const [a, b] = thirds;
    const ends = scalars.filter((v) => [a, b].every((m) => new RegExp(`\\b${v}\\b`).test(m.of)));
    const cut = (v: string) => new RegExp(`\\b${v}\\s*=\\s*(${a.mid}|${b.mid})\\b`);
    const both = a.mid !== b.mid && ends.length === 2 && ends.every((v) => cut(v).test(code));
    if (both) {
      const at = [...linesWith(new RegExp(`\\b(${a.mid}|${b.mid})\\s*=(?!=)`)), ...ends.flatMap((v) => linesWith(cut(v)))];
      const widths = together(ends[0], ends[1]).map(([x, y]) => Math.abs(x - y));
      if (ran(at, 3) && widths.length >= 2 && falling(widths)) {
        add({ id: "ternary-search", name: "Ternary search", why: `\`${a.mid}\` and \`${b.mid}\` cut the range in three, and the third that cannot hold the best goes`, lines: at, variables: [...ends, a.mid, b.mid] });
      }
    }
  }

  // ── flows ─────────────────────────────────────────────────────────────────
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

  // ── numbers ───────────────────────────────────────────────────────────────
  // Euclid on one line, or as a function that calls itself with (b, a mod b)
  const rest = code.match(/\b(\w+)\s*=\s*(\w+)\s*%\s*(\w+)\s*[;,]\s*\2\s*=\s*\3\s*[;,]\s*\3\s*=\s*\1\b/) ?? code.match(/\b(\w+)\s*%=\s*(\w+)\s*[;,]\s*(?:std\s*::\s*)?swap\s*\(\s*(?:\1\s*,\s*\2|\2\s*,\s*\1)\s*\)/) ??
    [...code.matchAll(/\b(\w+)\s*\(\s*(\w+)\s*,\s*(\w+)\s*%\s*\2\s*[,)]/g)].find((m) => new RegExp(`\\b${m[1]}\\s*\\(\\s*(?:\\w+\\s+)+${m[3]}\\s*,\\s*(?:\\w+\\s+)+${m[2]}\\b`).test(code));
  if (rest) {
    const at = linesWith(/%/).filter((l) => new RegExp(esc(rest[0].split(/[;,]/)[0])).test(code.split("\n")[l - 1]));
    if (ran(at, 2)) add({ id: "gcd", name: "Euclid's greatest common divisor", why: "the pair becomes the smaller number and the remainder, until the remainder is 0", lines: at, variables: [] });
  }
  // a multiple of one row is taken from another, so a column becomes 0
  const cellAt = (t: string, r: string, c: string) => `\\b${t}\\s*\\[\\s*${r}\\s*\\]\\s*\\[\\s*${c}\\s*\\]`;
  for (const m of code.matchAll(/\b(\w+)\s*\[\s*(\w+)\s*\]\s*\[\s*(\w+)\s*\]\s*(?:-=|=\s*\1\s*\[\s*\2\s*\]\s*\[\s*\3\s*\]\s*-)\s*([^;]+);/g)) {
    const [, t, row, col, value] = m;
    const from = value.match(new RegExp(`\\b${t}\\s*\\[\\s*(\\w+)\\s*\\]\\s*\\[\\s*${col}\\s*\\]`))?.[1];
    const at = linesWith(new RegExp(`${cellAt(t, row, col)}\\s*(?:-=|=(?!=)[^;]*-)`));
    if (from && from !== row && value.includes("*") && new RegExp(cellAt(t, row, from)).test(code) && ran(at, 3)) {
      add({ id: "gaussian-elimination", name: "Gaussian elimination", why: `a multiple of row \`${from}\` of \`${t}\` is taken from row \`${row}\`, which leaves a 0 in its column`, lines: at, variables: [t] });
    }
  }

  // a node of a segment tree, built with pointers: it joins what its two halves say
  const joins = code.match(/\b(\w+)\s*->\s*(\w+)\s*=(?!=)[^;]*\b\1\s*->\s*(\w+)\s*->\s*\2\b[^;]*\b\1\s*->\s*(\w+)\s*->\s*\2\b[^;]*;/);
  const halves = code.match(/\b(\w+)\s*=\s*(?:\(\s*([\w>-]+)\s*\+\s*([\w>-]+)\s*\)\s*(?:\/\s*2|>>\s*1)|([\w>-]+)\s*\+\s*\(\s*([\w>-]+)\s*-\s*\4\s*\)\s*\/\s*2)/);
  if (recursive && joins && halves && joins[3] !== joins[4]) {
    const mid = halves[1];
    const sides = [`\\(\\s*[^;]*\\b${mid}\\s*[,)]`, `\\(\\s*[^;]*\\b${mid}\\s*\\+\\s*1\\b`].every((x) => new RegExp(x).test(code));
    const at = linesWith(new RegExp(esc(joins[0])));
    if (sides && ran(at, 3)) {
      add({ id: "segment-tree", name: "Segment tree", why: `each node joins what its halves say in \`${joins[2]}\`, so it covers both their ranges`, lines: at, variables: [joins[2]] });
    }
  }

  // ── best path by another measure ──────────────────────────────────────────
  // the largest first, and a path is as good as its product or its weakest part
  for (const [, best, to, value, queue] of code.matchAll(/\b(\w+)\s*\[\s*(\w+)\s*\]\s*=(?!=)\s*([^;]+);[^{}]*?\b(\w+)\s*\.\s*(?:push|emplace)\s*\(/g)) {
    if (!states(queue).some((s) => s.kind === "seq" && s.as === "heap")) continue;
    const by = value.trim();
    const made = /^\w+$/.test(by) ? code.match(new RegExp(`\\b${by}\\s*=(?!=)\\s*([^;]+);`))?.[1] ?? "" : by;
    const better = new RegExp(`${esc(by)}\\s*>\\s*${best}\\s*\\[\\s*${to}\\s*\\]|\\b${best}\\s*\\[\\s*${to}\\s*\\]\\s*<\\s*${esc(by)}`).test(code);
    const at = linesWith(new RegExp(`\\b${best}\\s*\\[\\s*${to}\\s*\\]`));
    if (better && /\*|\bmin\s*\(/.test(made) && ran(at, 3)) {
      add({ id: "dijkstra", name: "Dijkstra's best paths", why: `the best node so far leaves \`${queue}\` first, and \`${best}\` of a node only gets better through it`, lines: at, variables: [best, queue] });
    }
  }

  // ── events and choices ────────────────────────────────────────────────────
  // each range opens at its start and closes at its end; events are read in order
  const plus = "(?:\\+\\+|\\+=)", minus = "(?:--|-=)";
  for (const list of names) {
    const s = states(list).at(-1);
    const pushed = (v: string) => linesWith(new RegExp(`\\b${list}\\s*\\.\\s*(?:push_back|emplace_back|push|emplace|insert)\\s*\\([^;]*,\\s*${v}\\s*[})]`));
    const opens = s?.kind === "map" ? linesWith(new RegExp(`\\b${list}\\s*\\[[^;=]*\\]\\s*${plus}|\\+\\+\\s*${list}\\s*\\[`)) : pushed("\\+?\\s*1");
    const closes = s?.kind === "map" ? linesWith(new RegExp(`\\b${list}\\s*\\[[^;=]*\\]\\s*${minus}|--\\s*${list}\\s*\\[`)) : pushed("-\\s*1");
    if (s?.kind === "map" && !s.pairs.every((p) => typeof p.key === "number")) continue; // stock per item, not change per time
    if (!opens.length || !closes.length || (s?.kind === "map" && /\bunordered_map\b/.test(code) && !new RegExp(`[^_]map\\s*<[^;]*>\\s*${list}\\b`).test(code))) continue;
    // `for (auto [time, change] : list) now += change`, or through the pair
    const loop = code.match(new RegExp(`\\bfor\\s*\\([^;:()]*?(?:\\[\\s*\\w+\\s*,\\s*(\\w+)\\s*\\]|(\\w+))\\s*:\\s*${list}\\s*\\)`));
    const change = loop?.[1] ?? (loop?.[2] ? `${loop[2]}\\s*\\.\\s*second` : undefined);
    const now = change && code.slice(loop!.index).match(new RegExp(`\\b(\\w+)\\s*\\+=\\s*${change}\\b`))?.[1];
    const sorted = s?.kind === "map" || new RegExp(`\\bsort\\s*\\(\\s*${list}\\b|\\bsort\\s*\\([^;]*\\b${list}\\s*\\.\\s*begin|\\b(?:priority_queue|multiset)\\b[^;]*\\b${list}\\b`).test(code);
    if (now && sorted && ran([...opens, ...closes], 3)) {
      add({ id: "sweep-line", name: "Sweep line over events", why: `\`${list}\` has an event for each start and each end, in order, and \`${now}\` counts what is open`, lines: [...new Set([...opens, ...closes, ...linesWith(new RegExp(`\\b${now}\\s*\\+=`))])], variables: [list, now] });
    }
  }
  // each one asks down its own list, and who is asked keeps the better offer
  const ask = code.match(/\b(\w+)\s*\[\s*(\w+)\s*\]\s*\[\s*(\w+)\s*(?:\[\s*\2\s*\]\s*\+\+|\[\s*\2\s*\])\s*\]/);
  if (ask) {
    const [, wishes, one, next] = ask;
    const held = [...code.matchAll(new RegExp(`\\b(\\w+)\\s*\\[\\s*(\\w+)\\s*\\]\\s*=\\s*${one}\\s*;`, "g"))].find((m) => m[1] !== wishes);
    const moved = linesWith(new RegExp(`\\b${next}\\s*\\[\\s*${one}\\s*\\]\\s*(?:\\+\\+|\\+=\\s*1)|\\+\\+\\s*${next}\\s*\\[\\s*${one}\\s*\\]`));
    // whoever is turned away is free again
    const old = held && new RegExp(`\\b${held[1]}\\s*\\[\\s*${held[2]}\\s*\\]`);
    const lost = held && [held[1] + "\\s*\\[\\s*" + held[2] + "\\s*\\]", ...[...code.matchAll(new RegExp(`\\b(\\w+)\\s*=\\s*${old!.source}\\s*;`, "g"))].map((m) => `${m[1]}\\b`)].join("|");
    if (held && moved.length && ran(moved, 3) && new RegExp(`(?:push|push_back|emplace|insert)\\s*\\(\\s*(?:${lost})|\\w+\\s*\\[\\s*(?:${lost})\\s*\\]\\s*=|\\w+\\s*=\\s*(?:${lost})\\s*;`).test(code) && /[^<-][<>]=?[^<>=]/.test(code)) {
      add({ id: "stable-matching", name: "Stable matching (Gale-Shapley)", why: `each asks down its own list in \`${wishes}\`, and \`${held[1]}\` keeps the better offer; whoever is turned away asks on`, lines: [...new Set([...moved, ...linesWith(new RegExp(`\\b${held[1]}\\s*\\[[^;]*\\]\\s*=(?!=)`))])], variables: [wishes, held[1]] });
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
