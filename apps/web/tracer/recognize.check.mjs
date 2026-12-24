// Runs labelled programs through the tracer and scores the recogniser.
// A wrong label fails; a missed one is only counted.
// Run: node tracer/recognize.check.mjs [folder of other labelled programs]
import fs, { readFileSync, readdirSync } from "node:fs";
import { EventEmitter } from "node:events";
import { syncBuiltinESMExports } from "node:module";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

fs.watch = () => Object.assign(new EventEmitter(), { close() {}, ref() { return this; }, unref() { return this; } });
syncBuiltinESMExports();

const root = fileURLToPath(new URL("..", import.meta.url));
const server = await createServer({ root, server: { middlewareMode: true, hmr: false, watch: null }, appType: "custom", logLevel: "error" });
const { runTrace } = await server.ssrLoadModule("/tracer/plugin.ts");
const { toCompileResult } = await server.ssrLoadModule("/src/services/trace/visualize.ts");

const other = process.argv[2];
const corpus = other ? `${other}/` : root + "tracer/corpus/";
const list = (s) => (s ?? "").split(",").map((x) => x.trim()).filter(Boolean);
const store = readFileSync(root + "src/store/useFileStore.ts", "utf8");
const builtins = Object.fromEntries([...store.matchAll(/const (\w+)_CPP = `([\s\S]*?)`;/g)].map((m) => [m[1], m[2]]));
const labels = other ? {} : JSON.parse(readFileSync(corpus + "builtins.json", "utf8"));

const cases = readdirSync(corpus).filter((f) => f.endsWith(".cpp")).sort().map((file) => {
  const source = readFileSync(corpus + file, "utf8");
  const tag = (name) => source.match(new RegExp(`^// ${name}:(.*)$`, "m"))?.[1];
  return { name: file.slice(0, -4), source, expect: list(tag("expect")), allow: list(tag("allow")) };
});
for (const [name, { expect, allow }] of Object.entries(labels)) {
  cases.push({ name, source: builtins[name], expect: expect ? [expect] : [], allow: allow.split(" ").filter(Boolean) });
}

// the same programs with other variable names: rules must not depend on them
const RENAME = ["nums", "left", "right", "lo", "hi", "mid", "seen", "dp", "st", "heap", "grid", "count", "q", "parent", "path", "window", "total", "values", "arr", "height"];
// not struct fields, and left/right stay where they name a tree's children
const renamed = (source) =>
  // without main(), the harness picks arguments by parameter name (lo, hi)
  RENAME.filter((name) => !(/TreeNode|\*\s*left\b/.test(source) && /^(left|right)$/.test(name)))
    .filter((name) => /\bint main\b/.test(source) || !/^(lo|hi)$/.test(name))
    .reduce((s, name, i) => s.replace(new RegExp(`(?<!\\.|->|\\w)${name}(?!\\w)`, "g"), `zz${i}`), source);
if (!other) cases.push(...cases.map((c) => ({ ...c, name: `${c.name} (renamed)`, source: renamed(c.source) })));

let hit = 0, missed = 0, wrong = 0, broken = 0;
async function score({ name, source, expect, allow }) {
  const trace = await runTrace(source, { array: [5, 2, 8, 1, 9, 3] });
  const result = toCompileResult(source, trace, []);
  if (!result.ok) {
    broken++;
    console.log(`BROKEN ${name}  ${result.errors[0]?.message}`);
    return;
  }
  const got = (result.findings ?? []).map((f) => (f.id === "sorting" ? `sorting:${f.name}` : f.id));
  const lost = expect.filter((e) => !got.includes(e));
  const extra = got.filter((g) => !expect.includes(g) && !allow.includes(g));
  hit += expect.length - lost.length;
  missed += lost.length;
  wrong += extra.length;
  if (lost.length) console.log(`missed ${name}  ${lost.join(", ")}`);
  if (extra.length) console.log(`WRONG  ${name}  ${extra.join(", ")}`);
}
const total = cases.length;
await score(cases.shift()); // builds the precompiled header once
await Promise.all(Array.from({ length: 10 }, async () => { while (cases.length) await score(cases.shift()); }));
console.log(`${total} programs: ${hit} right, ${missed} missed, ${wrong} wrong, ${broken} broken`);
await server.close();
process.exit(wrong || broken ? 1 : 0);
