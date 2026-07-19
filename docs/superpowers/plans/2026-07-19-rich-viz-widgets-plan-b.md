# Rich Viz Widgets — Plan B (C++ interpreter hint inference + @viz annotations)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Uploaded C++ drives the Plan A widget kit: the interpreter infers `Step.viz` hints from code shape (name heuristics) with `// @viz` comment annotations as override.

**Architecture:** A `VizHintEngine` inside `packages/parser` computes a per-run static profile (window pair, freq maps, sets, aggregates, boards, pointer roles) from the parsed program + annotations, then stamps per-step dynamic values (window indices, aggregate values) at each step emission in `CppInterpreter`. Renderer unchanged — it already consumes `Step.viz` (Plan A). **Depends on Plan A tasks A1–A5 being merged.**

**Tech Stack:** TypeScript, existing hand-rolled `Lexer`/`CppParser`/`CppInterpreter` in `packages/parser`. No new dependencies.

## Global Constraints

- Parser only walks AST/comments — never executes uploaded code beyond the existing interpreter.
- Heuristics conservative: ambiguity (e.g. two candidate window pairs) → emit nothing, never guess.
- `@viz` annotations override heuristics; malformed directives → `console.warn` + ignore, never an error step.
- All hints optional: code with no matches renders exactly as today.
- Steps without `viz` must remain byte-identical in behavior (no perf regression: profile computed once per run, per-step stamping O(pairs)).
- No test framework. Each task: `pnpm build` green + manual paste-code checks named in the task + commit.
- Branch: `ui/codedive-reskin`.

**Annotation grammar (verbatim from spec):**
```
// @viz window <leftVar> <rightVar>
// @viz freq <mapVar> [need=<mapVar>]
// @viz set <var>
// @viz pointer <role>=<var> [<role>=<var> ...]     roles: left right i j k slow fast mid
// @viz chart <arrayVar>
// @viz board <matrixVar> [box=<n>]
// @viz aggregate <var> [<var> ...]
// @viz off
```

**Heuristic rules (verbatim from spec, priority order):**
1. Int index pair named (`left`,`right`) | (`l`,`r`) | (`lo`,`hi`) | (`start`,`end`), both used to subscript the same array/string → window region (dimOutside=true) + pointer roles left/right. Exactly one candidate pair required.
2. Vars named `slow`/`fast` → pointer roles.
3. Hashmap written only via `++`/`+= 1` on subscript → freqmap hint. If exactly two such maps and one is populated only before the main loop from a parameter, then only read → it becomes `needTarget` of the other.
4. Hashset, or any var named `seen`|`visited`|`used` that is a map/set → set hint.
5. Scalars named `max*`|`min*`|`best`|`res`|`result`|`count`|`ans` (int/long/double) → aggregates entries (label = var name).
6. `vector<vector<T>>` param with ≥3 equal-length rows → board hint; boxSize=3 iff 9×9.

---

### Task B1: Annotation lexing + VizProfile model

**Files:**
- Create: `packages/parser/src/viz/VizProfile.ts`
- Create: `packages/parser/src/viz/AnnotationParser.ts`
- Modify: `packages/parser/src/lexer/Lexer.ts` ONLY IF comments are currently discarded without capture — inspect first; if comments are dropped, capture `// @viz…` lines via a pre-pass regex over source in `AnnotationParser` instead (preferred, zero lexer risk).

**Interfaces:**
- Produces:

```ts
// VizProfile.ts
export interface VizProfile {
  off: boolean;
  window?: { left: string; right: string };          // variable names
  pointerRoles: Record<string, string>;              // varName → role
  freqMaps: { map: string; need?: string }[];
  sets: string[];
  charts: string[];
  boards: { name: string; boxSize?: number }[];
  aggregates: string[];                              // variable names
}
export function emptyProfile(): VizProfile;

// AnnotationParser.ts
export function parseAnnotations(source: string): Partial<VizProfile>;
// Scans /^\s*\/\/\s*@viz\s+(.+)$/gm; malformed directive → console.warn + skip.
```

- [ ] **Step 1: Implement `VizProfile.ts`** (types above + `emptyProfile()` returning `{ off: false, pointerRoles: {}, freqMaps: [], sets: [], charts: [], boards: [], aggregates: [] }`).

- [ ] **Step 2: Implement `AnnotationParser.ts`**

```ts
import type { VizProfile } from "./VizProfile";

export function parseAnnotations(source: string): Partial<VizProfile> {
  const out: Partial<VizProfile> & { pointerRoles?: Record<string, string> } = {};
  const rx = /^\s*\/\/\s*@viz\s+(.+)$/gm;
  let m: RegExpExecArray | null;
  while ((m = rx.exec(source))) {
    const parts = m[1].trim().split(/\s+/);
    const [cmd, ...args] = parts;
    switch (cmd) {
      case "off": out.off = true; break;
      case "window":
        if (args.length === 2) out.window = { left: args[0], right: args[1] };
        else console.warn(`@viz window expects 2 vars, got: ${m[1]}`);
        break;
      case "freq": {
        if (args.length >= 1) {
          const need = args.find((a) => a.startsWith("need="))?.slice(5);
          (out.freqMaps ??= []).push({ map: args[0], need });
        } else console.warn(`@viz freq expects a map var: ${m[1]}`);
        break;
      }
      case "set":
        if (args[0]) (out.sets ??= []).push(args[0]);
        else console.warn(`@viz set expects a var: ${m[1]}`);
        break;
      case "pointer": {
        for (const a of args) {
          const [role, v] = a.split("=");
          if (role && v && ["left","right","i","j","k","slow","fast","mid"].includes(role))
            (out.pointerRoles ??= {})[v] = role;
          else console.warn(`@viz pointer bad pair: ${a}`);
        }
        break;
      }
      case "chart":
        if (args[0]) (out.charts ??= []).push(args[0]);
        else console.warn(`@viz chart expects an array var: ${m[1]}`);
        break;
      case "board": {
        if (args[0]) {
          const box = args.find((a) => a.startsWith("box="))?.slice(4);
          (out.boards ??= []).push({ name: args[0], boxSize: box ? parseInt(box, 10) : undefined });
        } else console.warn(`@viz board expects a matrix var: ${m[1]}`);
        break;
      }
      case "aggregate":
        if (args.length) (out.aggregates ??= []).push(...args);
        else console.warn(`@viz aggregate expects vars: ${m[1]}`);
        break;
      default:
        console.warn(`Unknown @viz directive: ${m[1]}`);
    }
  }
  return out;
}
```

- [ ] **Step 3: Build + commit**

```bash
pnpm build
git add packages/parser/src/viz
git commit -m "feat(parser): @viz annotation parser + VizProfile model"
```

---

### Task B2: Heuristic profiler

**Files:**
- Create: `packages/parser/src/viz/HeuristicProfiler.ts`
- Reference (read first): `packages/parser/src/interpreter/CppInterpreter.ts` — find how it tracks: declared int vars, arrays subscripted (`arr[i]` evaluation path), hashmaps (`__hashmaps__` source), hashsets, matrix params. The profiler needs static facts; extract them from whatever the interpreter/parser already records (declared variable table, subscript expressions in AST). Do NOT re-parse.

**Interfaces:**
- Consumes: the parsed program representation the interpreter holds (AST from `CppParser`), plus its variable/type tables.
- Produces:

```ts
export interface StaticFacts {
  intVars: string[];                                  // declared int/size_t index vars
  subscripts: { array: string; indexVar: string }[];  // arr[x] pairs seen in AST
  counterMaps: string[];                              // maps only written via ++ / += 1
  readOnlyPreloopMaps: string[];                      // built before main loop from a param, then only read
  hashSets: string[];
  mapLikeNames: string[];                             // all map/set var names
  scalarNames: string[];                              // int/long/double scalars
  matrixParams: { name: string; rows: number; cols: number; uniform: boolean }[];
}
export function buildProfile(facts: StaticFacts, annotations: Partial<VizProfile>): VizProfile;
```

`buildProfile` merges: annotations win per field; `off: true` → return profile with only `off`. Heuristics fill unset fields per the 6 rules in Global Constraints. Window rule: candidate pairs = [["left","right"],["l","r"],["lo","hi"],["start","end"]] where both names ∈ intVars AND both subscript the same array (via `subscripts`); exactly 1 match → window + pointerRoles; else none. Sets rule: `hashSets` ∪ (mapLikeNames named seen/visited/used), minus any freqmap/need names. Aggregates rule: scalarNames matching `/^(max|min)/i` or ∈ {best,res,result,count,ans}.

- [ ] **Step 1: Read interpreter/AST; implement the cheapest `StaticFacts` collector** — a walk over the existing AST node types collecting facts above. Put it in `HeuristicProfiler.ts` as `collectFacts(ast): StaticFacts` if the AST is exposed; if the interpreter's internal tables are easier (e.g., it already knows hashmaps + matrix params at runtime), collect the runtime-known parts at interpret start and pass them in — document the split in your report.
- [ ] **Step 2: Implement `buildProfile` per rules above.**
- [ ] **Step 3: Runnable check** — add `packages/parser/src/viz/__verify__/profile.check.ts` (mirror the `__verify__` convention in packages/algorithms):

```ts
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
```

Run it the way the repo runs TS directly (`pnpm --filter @algoviz/parser exec tsx src/viz/__verify__/profile.check.ts` — adjust to actual package name/tooling; if no TS runner exists, compile via the package's tsc output and run with node). Expected: `profile.check OK`, no assertion output.

- [ ] **Step 4: Build + commit**

```bash
pnpm build
git add packages/parser/src/viz
git commit -m "feat(parser): heuristic viz profiler with annotation override"
```

---

### Task B3: Per-step hint stamping in CppInterpreter

**Files:**
- Modify: `packages/parser/src/interpreter/CppInterpreter.ts` (profile init + step emission)
- Reference: the step-build site around lines 1140–1180 (where `variables.__hashmaps__`, `__namedArrays__`, `__matrix2D__`, `__matrixParams__` are assembled).

**Interfaces:**
- Consumes: `VizProfile` (B1/B2), `VizHints`/`WidgetHint` types from `@algoviz/core/models/VizHints` (Plan A A1).
- Produces: every emitted Step gains `viz` when the profile is non-empty:
  - `regions`: window profile + current values of leftVar/rightVar from env → `[{ kind: "window", target: <primary array name>, fromIndex, toIndex, dimOutside: true }]` (skip if either var unset/non-number or fromIndex > toIndex).
  - `pointerRoles`: profile roles mapped from var names to the pointer LABELS the interpreter emits for those vars (inspect how pointers are labeled today; if labels are the var names, pass through).
  - `widgets`: freqMaps → `{ target, kind: "freqmap", needTarget }`; sets → `{ target, kind: "set" }`; charts → `{ target, kind: "chart" }`; boards → `{ target, kind: "board", boxSize }`.
  - `aggregates`: `{ [name]: currentEnvValue }` for each profile aggregate var currently defined with a scalar value.
- Constraint: build the static parts of the hint object ONCE at run start; per step only stamp dynamic values (window indices, aggregate values).

- [ ] **Step 1: Wire profile construction at interpret start** (source text is available where `CppCompilerService` calls the interpreter — annotations need raw source; pass it through if not already available; `parseAnnotations(source)` + facts + `buildProfile`).
- [ ] **Step 2: Stamp `viz` at the step-build site.**
- [ ] **Step 3: Build + manual checks in `pnpm dev`** (paste each, Compile+Run):

Check 1 — sliding window (heuristic window + aggregate):
```cpp
int lengthOfLongestSubstring(string s) {
    unordered_set<char> seen;
    int left = 0, maxLen = 0;
    for (int right = 0; right < s.size(); right++) {
        while (seen.count(s[right])) { seen.erase(s[left]); left++; }
        seen.insert(s[right]);
        maxLen = max(maxLen, right - left + 1);
    }
    return maxLen;
}
```
Expected: window dims outside left..right, blue LEFT / sky RIGHT chips, `seen` set chips, `maxLen` in aggregates footer.

Check 2 — freq map heuristic:
```cpp
bool isAnagram(string s, string t) {
    unordered_map<char,int> countS;
    unordered_map<char,int> countT;
    for (int i = 0; i < s.size(); i++) countS[s[i]]++;
    for (int j = 0; j < t.size(); j++) countT[t[j]]++;
    return countS == countT;
}
```
Expected: both maps render as freq cards (no needTarget pairing — both written in loops; pairing rule requires one read-only preloop map).

Check 3 — annotation override:
```cpp
// @viz off
```
prepended to Check 1 → plain rendering, no hints.

- [ ] **Step 4: Commit**

```bash
git add packages/parser apps/web/src
git commit -m "feat(parser): interpreter stamps viz hints per step (windows, sets, freq, aggregates)"
```

---

### Task B4: Docs + verification

**Files:**
- Modify: `SUPPORTED_CPP_SUBSET.md` (append `@viz` annotation section — grammar block from this plan's header, verbatim, plus one sliding-window example)
- Files: no code.

- [ ] **Step 1: Append annotation docs to `SUPPORTED_CPP_SUBSET.md`.**
- [ ] **Step 2: Full manual pass:** B3's three checks again post-merge; plus a sudoku-shaped `vector<vector<int>>&` param (9×9) renders BoardWidget with 3×3 overlay; plain bubble-sort C++ (no matching names) renders exactly as before; `pnpm build` green.
- [ ] **Step 3: Run `profile.check.ts` once more; commit docs.**

```bash
git add SUPPORTED_CPP_SUBSET.md
git commit -m "docs: @viz annotation reference in C++ subset doc"
```
