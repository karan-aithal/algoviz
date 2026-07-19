import { parseAnnotations } from "../AnnotationParser";
import { buildProfile } from "../HeuristicProfiler";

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
console.log("profile.check OK");
