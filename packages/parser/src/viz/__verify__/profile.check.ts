import { parseAnnotations } from "../AnnotationParser";
import { buildProfile, collectFacts } from "../HeuristicProfiler";
import { Lexer } from "../../lexer/Lexer";
import { CppParser } from "../../parser/CppParser";

// annotation parsing
const a = parseAnnotations(`// @viz window left right\n// @viz freq counts need=needMap\n// @viz off`);
console.assert(a.window?.left === "left" && a.window?.right === "right", "window parse");
console.assert(a.freqMaps?.[0].map === "counts" && a.freqMaps?.[0].need === "needMap", "freq parse");
console.assert(a.off === true, "off parse");

// heuristic window: unambiguous pair
const p = buildProfile(
  { intVars: ["left", "right", "n"], subscripts: [{ array: "s", indexVar: "left" }, { array: "s", indexVar: "right" }],
    counterMaps: [], readOnlyPreloopMaps: [], hashSets: [], mapLikeNames: [], scalarNames: ["maxLen"],
    matrixParams: [] },
  {}
);
console.assert(p.window?.left === "left" && p.window?.right === "right", "window heuristic");
console.assert(p.pointerRoles["left"] === "left" && p.pointerRoles["right"] === "right", "roles");
console.assert(p.aggregates.includes("maxLen"), "aggregate heuristic");

// ambiguity → nothing
const q = buildProfile(
  { intVars: ["l", "r", "lo", "hi"], subscripts: [
      { array: "s", indexVar: "l" }, { array: "s", indexVar: "r" },
      { array: "s", indexVar: "lo" }, { array: "s", indexVar: "hi" }],
    counterMaps: [], readOnlyPreloopMaps: [], hashSets: [], mapLikeNames: [], scalarNames: [], matrixParams: [] },
  {}
);
console.assert(q.window === undefined, "ambiguous window suppressed");

// readOnlyPreloopMaps: preload-shaped RangeForStmt positioned AFTER the main
// counting loop (not before) must NOT be classified as preloop — order
// matters, not just "incremented inside some RangeForStmt somewhere".
const preloopSrc = `
int solve(vector<int>& nums, vector<int>& other) {
  map<int,int> counts;
  map<int,int> need;
  for (int i = 0; i < nums.size(); i++) {
    counts[nums[i]]++;
  }
  for (int x : other) {
    need[x]++;
  }
  return 0;
}
`;
const preloopProgram = new CppParser(new Lexer(preloopSrc).tokenize()).parse();
const preloopFacts = collectFacts(preloopProgram);
console.assert(preloopFacts.readOnlyPreloopMaps.length === 0, "trailing range-for not misread as preload");
const r = buildProfile(preloopFacts, {});
console.assert(
  r.freqMaps.every((f) => f.need === undefined),
  "no needTarget pairing when preload-shaped loop comes after the counting loop"
);

// readOnlyPreloopMaps: a map preload-shaped via `for (x : param) map[x]++`
// but ALSO re-incremented later in a separate top-level statement must NOT
// be classified as preloop — "nothing touches it earlier" isn't enough,
// nothing may touch it anywhere else either (total increment-site count
// must be exactly 1).
const reincrementSrc = `
int solve(vector<int>& nums, vector<int>& other) {
  map<int,int> a;
  map<int,int> b;
  for (int x : nums) { a[x]++; }
  for (int i = 0; i < other.size(); i++) { b[other[i]]++; }
  for (int i = 0; i < nums.size(); i++) { a[nums[i]]++; }
  return 0;
}
`;
const reincrementProgram = new CppParser(new Lexer(reincrementSrc).tokenize()).parse();
const reincrementFacts = collectFacts(reincrementProgram);
console.assert(
  reincrementFacts.readOnlyPreloopMaps.length === 0,
  "map re-incremented later is not misread as read-only preload"
);
const s = buildProfile(reincrementFacts, {});
console.assert(
  s.freqMaps.every((f) => f.need === undefined),
  "no needTarget pairing when the preload map is re-incremented after its preload site"
);

console.log("profile.check OK");
