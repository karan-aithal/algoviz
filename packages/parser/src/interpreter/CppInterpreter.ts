import type {
  Program, FuncDecl, Stmt, Expr,
  VarDeclStmt, IfStmt, ForStmt, RangeForStmt, WhileStmt, DoWhileStmt,
  BinaryExpr, BinaryOp, UnaryExpr, PostfixExpr,
  AssignExpr, IndexExpr, CallExpr, LambdaExpr, MemberExpr,
} from "../ast/ASTNode";import type { RuntimeValue, IterValue } from "./Value";
import { intVal, boolVal, strVal, charVal, VOID, toNumber, toBool } from "./Value";
import type { MatrixRef } from "./Value";
import { Environment } from "./Environment";
import { Heap } from "./HeapArray";
import type { VizHints, WidgetHint } from "@algoviz/core/models/VizHints";
import type { CallStackFrame } from "@algoviz/core/models/Step";
import type { VizProfile } from "../viz/VizProfile";
import { emptyProfile } from "../viz/VizProfile";
import { parseAnnotations } from "../viz/AnnotationParser";
import { collectFacts, buildProfile } from "../viz/HeuristicProfiler";

// ── Framework-agnostic output ──────────────────────────────────────────────────

export type OpKind = "compare" | "swap" | "write" | "call" | "return" | "error";

export interface InterpretedOp {
  kind:      OpKind;
  line:      number;
  arrayId:   string;
  indices:   number[];
  values:    number[];
  message:   string;
  variables: Record<string, unknown>;
  callStack: CallStackFrame[];
  viz?:      VizHints;
}

export interface CallTreeNode {
  id:        string;
  label:     string;
  parentId:  string | null;
  depth:     number;
  done:      boolean;
  returnVal?: number;
}

export interface InterpretResult {
  ok:             boolean;
  ops:            InterpretedOp[];
  initialArray:   { id: string; value: number }[];
  primaryArray:   string;
  entryCount:     number;
  fnName:         string;
  error?:         string;
  detectedInputs: DetectedInput[];
  outputLines:    string[];
  allArrays?:     Record<string, { id: string; value: number }[]>;
  /** True only when the entry function actually declares an array/vector param
   *  (not merely auto-detected from an internal local array) — tells the UI
   *  whether the main array-input field applies to this function at all. */
  hasArrayInput:  boolean;
}

export interface DetectedInput {
  name:   string;
  kind:   "array" | "scalar" | "matrix" | "string";
  values: number[];
  rows?:  number[][];  // For kind === "matrix"
  text?:  string;      // For kind === "string"
  /** `string` only: a vector of strings, one per line */
  multiline?: boolean;
}

// ── Control-flow signals ───────────────────────────────────────────────────────

class ReturnSignal {
  readonly value: RuntimeValue;
  constructor(value: RuntimeValue) { this.value = value; }
}
class BreakSignal    {}
class ContinueSignal {}

const MAX_STEPS = 2000;

/** main(), else the first function no other function calls. Helpers such as
 *  partition() or merge() are declared first, so position alone picks wrong. */
function pickEntry(functions: readonly FuncDecl[]): FuncDecl | undefined {
  const called = new Set<string>();
  const walk = (node: unknown, self: string): void => {
    if (!node || typeof node !== "object") return;
    const { kind, callee } = node as { kind?: string; callee?: { kind: string; name: string } };
    if (kind === "CallExpr" && callee?.kind === "Identifier" && callee.name !== self) called.add(callee.name);
    for (const child of Object.values(node)) walk(child, self);
  };
  for (const f of functions) walk(f.body, f.name);
  return functions.find((f) => f.name === "main")
    ?? functions.find((f) => !called.has(f.name))
    ?? functions[0];
}

// ── Interpreter ────────────────────────────────────────────────────────────────

export class CppInterpreter {
  private env    = new Environment();
  private heap   = new Heap();
  private ops:   InterpretedOp[] = [];
  private opCount = 0;
  private primaryArray: string | null = null;
  private currentLine = 0;
  private frames: string[] = [];
  /** Env scope-stack index where each frame's own locals begin (parallel to `frames`). */
  private frameScopeStart: number[] = [];
  /** Line each frame is currently at/suspended at (parallel to `frames`). */
  private frameLine: number[] = [];
  private callDepth = 0;
  private functionRegistry = new Map<string, FuncDecl>();
  private pendingTmpName: string | null = null;
  private pendingTmpSrc:  { heapId: string; index: number; origValue: number; origEntryId: string } | null = null;
  /** Current range-for element so body ops (empty indices) keep the cell highlighted. */
  private rangeForCtx: { heapId: string; index: number } | null = null;
  /** HashMap storage: mapId → Map<key, value> */
  private hashmaps = new Map<string, Map<number, number>>();

  /** cin/input overrides: varName → values to inject on cin >> varName */
  private cinOverrides = new Map<string, number[]>();
  /** cin/input overrides for std::string vars: varName → text to inject on cin >> varName */
  private cinStringOverrides = new Map<string, string>();
  /** Lines captured from cout << ... statements and function return values */
  private outputLines: string[] = [];
  /** Call tree nodes for recursion tree visualisation */
  private callTreeNodes: CallTreeNode[] = [];
  /** Stack of call tree node IDs representing the current call path */
  private callPathIds:   string[]       = [];
  /** All named vector/array variables declared in C++ code (for visualization) */
  private namedArrays:   Set<string>    = new Set();
  /** 2D matrix arrays: heapId → rows captured via push_back(arrayValue) */
  private matrix2D:      Map<string, number[][]> = new Map();
  /** Counter for anonymous vector<T>(n, v) temporaries */
  private tmpVecSeq = 0;
  /** Every live matrix (params and locals) — snapshotted into each step */
  private matrixRefs: Map<string, MatrixRef> = new Map();

  // ── Rich-viz hints (Plan B): built ONCE per run, stamped per step ──────────
  /** Static viz profile for the current run (heuristics + @viz annotations). */
  private vizProfile: VizProfile = emptyProfile();
  /** Static widget list derived from vizProfile — same reference every step. */
  private vizWidgets: WidgetHint[] = [];
  /** True when vizProfile has nothing to show (no window/widgets/aggregates, not off). */
  private vizEmpty = true;

  // ── Entry point ──────────────────────────────────────────────────────────────

  interpret(program: Program, inputValues: number[], entryIds: string[], cinOverrides?: Record<string, number[]>, matrixOverrides?: Record<string, number[][]>, source?: string, stringOverrides?: Record<string, string>): InterpretResult {
    this.ops      = [];
    this.opCount  = 0;
    this.frames   = [];
    this.callDepth= 0;
    this.hashmaps.clear();
    this.outputLines = [];
    this.callTreeNodes = [];
    this.callPathIds   = [];
    this.namedArrays.clear();
    this.matrix2D.clear();
    this.matrixRefs.clear();
    this.cinOverrides.clear();
    if (cinOverrides) {
      for (const [name, vals] of Object.entries(cinOverrides)) {
        this.cinOverrides.set(name, vals);
      }
    }
    this.cinStringOverrides.clear();
    if (stringOverrides) {
      for (const [name, text] of Object.entries(stringOverrides)) {
        this.cinStringOverrides.set(name, text);
      }
    }
    this.functionRegistry.clear();
    for (const fn of program.functions) this.functionRegistry.set(fn.name, fn);

    // Build the viz profile ONCE for this run (annotations + AST heuristics).
    // Per-step stamping (pushOp) only recomputes the dynamic bits (window
    // indices from live env values, aggregate current values) — O(pairs).
    const annotations = source ? parseAnnotations(source) : {};
    const facts = collectFacts(program, matrixOverrides);
    this.vizProfile = buildProfile(facts, annotations);
    this.vizWidgets = [
      ...this.vizProfile.freqMaps.map((f): WidgetHint => ({ target: f.map, kind: "freqmap", needTarget: f.need })),
      ...this.vizProfile.sets.map((s): WidgetHint => ({ target: s, kind: "set" })),
      ...this.vizProfile.charts.map((c): WidgetHint => ({ target: c, kind: "chart" })),
      ...this.vizProfile.boards.map((b): WidgetHint => ({ target: b.name, kind: "board", boxSize: b.boxSize })),
    ];
    this.vizEmpty = !this.vizProfile.off
      && !this.vizProfile.window
      && this.vizWidgets.length === 0
      && this.vizProfile.aggregates.length === 0;

    let detectedInputs = this.extractDetectedInputs(program);

    const mainFn = pickEntry(program.functions);
    if (!mainFn) return this.fail("No function definitions found.");

    const matrixParams  = mainFn.params.filter((p) => p.typeSpec.isMatrix && p.name);
    const arrayParam   = mainFn.params.find((p) => p.typeSpec.isArray && !p.typeSpec.isMatrix);
    const vectorParams  = mainFn.params.filter((p) => p.typeSpec.isVector && !p.typeSpec.isMatrix && p.name);
    const stringParams  = mainFn.params.filter((p) => p.typeSpec.isString && p.name);
    const scalarParams  = mainFn.params.filter((p) => !p.typeSpec.isArray && !p.typeSpec.isVector && !p.typeSpec.isString && p.name);
    const hasArrayInput = !!arrayParam || vectorParams.length > 0;

    const heapId = arrayParam?.name ?? (vectorParams.length > 0 ? vectorParams[0].name! : "_arr");
    // Only treat as primary if there is a real array/vector param in the signature
    this.primaryArray = hasArrayInput ? heapId : null;

    const safeIds = entryIds.length === inputValues.length
      ? entryIds : inputValues.map((_, i) => `n${i}`);

    if (hasArrayInput) {
      this.heap.allocate(heapId, inputValues, safeIds);
      if (heapId !== "_arr") this.namedArrays.add(heapId);
    } else {
      // Scalar-only function — allocate empty placeholder so pushOp fallback works
      this.heap.allocate("_arr", [], []);
    }

    // Snapshot the initial heap state BEFORE execution so in-place algorithms
    // (sorting, etc.) don't overwrite the original input in initialArray.
    const preExecValues = [...inputValues];
    const preExecIds    = [...safeIds];

    this.env = new Environment();
    this.env.push();
    // Globals and class data members (e.g. `static const int MOD = 1e9 + 7;`) —
    // defined before params so a param of the same name still wins.
    for (const g of program.globals) {
      try { this.execVarDecl(g); } catch { /* unsupported global initializer — skip */ }
    }
    if (arrayParam?.name) this.env.define(arrayParam.name, { type: "array", heapId });

    // Bind each scalar param to its argument value, resolved by NAME from the UI
    // overrides — a scalar is just a function argument (k, target, ...), never
    // silently reinterpreted as "the array size".
    //   1. named override  (cinOverrides[name])         — the value the user typed
    //   2. positional       (inputValues[i])            — scalar-only funcs (no array param)
    //   3. array length      — legacy (T arr[], int n): a lone unset scalar beside an
    //                          array defaults to the length so classic size params still work
    const legacySizeFallback = !!arrayParam && scalarParams.length === 1;
    // Params that describe the array itself are filled from it, even beside k or
    // target: a size by name, and lo/hi only when both ends of a range are present.
    // ponytail: name-based; an unrelated `int n` next to an array would be filled too.
    const LOW = /^(lo|low|l|left|start)$/, HIGH = /^(hi|high|r|right|end)$/;
    const isRange = scalarParams.some((p) => LOW.test(p.name!)) && scalarParams.some((p) => HIGH.test(p.name!));
    const fromArray = (name: string): number | undefined => {
      if (!hasArrayInput) return undefined;
      if (/^(n|size|len|length|numsSize|arrSize)$/.test(name)) return inputValues.length;
      if (isRange && LOW.test(name)) return 0;
      if (isRange && HIGH.test(name)) return inputValues.length - 1;
      return undefined;
    };
    scalarParams.forEach((p, i) => {
      const override   = this.cinOverrides.get(p.name!)?.[0];
      const positional = arrayParam ? undefined : inputValues[i];
      const fallback   = legacySizeFallback ? inputValues.length : 0;
      this.env.define(p.name!, intVal(override ?? fromArray(p.name!) ?? positional ?? fallback));
    });

    // Initialize std::string params from stringOverrides (UI text fields)
    for (const p of stringParams) {
      this.env.define(p.name!, strVal(stringOverrides?.[p.name!] ?? ""));
    }

    // Initialize additional vector params (e.g. costs in mincostTickets)
    for (const p of mainFn.params) {
      if (!p.name || !p.typeSpec.isVector || p.typeSpec.isMatrix || p.name === heapId) continue;
      const overrideVals = this.cinOverrides.get(p.name) ?? [];
      const paramIds     = overrideVals.map((_, i) => `${p.name}_${i}`);
      this.heap.allocate(p.name, overrideVals, paramIds);
      this.env.define(p.name, { type: "array", heapId: p.name });
      this.namedArrays.add(p.name);
    }

    // Initialize 2D matrix params
    for (const p of matrixParams) {
      const rows = matrixOverrides?.[p.name!] ?? [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
      const rowHeapIds = rows.map((_, i) => `${p.name!}_row${i}`);
      for (let r = 0; r < rows.length; r++) {
        this.heap.allocate(rowHeapIds[r], rows[r], rows[r].map((_, c) => `${p.name!}_${r}_${c}`));
      }
      const matRef: MatrixRef = { type: "matrix", matrixId: p.name!, rowHeapIds };
      this.env.define(p.name!, matRef);
      this.matrixRefs.set(p.name!, matRef);
    }

    if (mainFn.name === "main") this.initMain(mainFn, heapId, inputValues, safeIds);

    this.frames = [mainFn.name];
    this.frameScopeStart = [this.env.scopeDepth() - 1];
    this.frameLine = [0];
    let returnValue: RuntimeValue | undefined;
    try {
      this.execBlock(mainFn.body.body);
    } catch (e) {
      if (e instanceof ReturnSignal) { returnValue = e.value; }
      else if (!(e instanceof BreakSignal) && !(e instanceof ContinueSignal)) {
        this.pushOp("error", [], `Error: ${e instanceof Error ? e.message : String(e)}`);
      }
    } finally {
      // Keep the entry frame so the final "Result" step still shows a call stack
      // (its scope is popped, so it correctly reports no locals). `frames` is
      // reset per run at the top of interpret().
      this.env.pop();
    }
    const finalPrimary = (() => {
      if (this.primaryArray) return this.primaryArray;
      // Scalar-only function: auto-detect primaryArray as the most-operated heap array
      // Exclude matrix row heaps (e.g. "matrix_row0") — they are not 1D primary arrays
      const matrixRowRe = /^.+_row\d+$/;
      const opCounts = new Map<string, number>();
      for (const op of this.ops) {
        if (op.arrayId && op.arrayId !== "_arr" && !matrixRowRe.test(op.arrayId))
          opCounts.set(op.arrayId, (opCounts.get(op.arrayId) ?? 0) + 1);
      }
      if (opCounts.size > 0) {
        const best = [...opCounts.entries()].sort((a, b) => b[1] - a[1])[0][0];
        this.primaryArray = best;
        return best;
      }
      return heapId;
    })();
    const arr = this.heap.has(finalPrimary) ? this.heap.get(finalPrimary)
              : this.heap.has(heapId)       ? this.heap.get(heapId)
              : null;

    // Hitting MAX_STEPS aborts execution mid-run, so the trace (and any "Result")
    // would otherwise end silently on an arbitrary step. Say so instead.
    if (this.opCount >= MAX_STEPS) {
      this.opCount = 0; // let the note and the final step through the pushOp cap
      this.pushOp("error", [], `Stopped after ${MAX_STEPS} steps — result incomplete. Shrink the input or loop bounds.`, mainFn.body.line);
    }

    // Final step for EVERY run: value-returning fn shows the return value; a void /
    // fell-off-the-end fn (in-place rotate, sort, ...) shows the final array state.
    if (this.ops.length > 0) {
      if (returnValue && returnValue.type !== "void") {
        this.pushOp("return", [], `Result: ${this.runtimeValueToString(returnValue)}`, mainFn.body.line);
      } else if (arr) {
        this.pushOp("return", [], `Result: [${arr.values.join(", ")}]`, mainFn.body.line, finalPrimary);
      }
    }

    // Build initialArray from the snapshot taken BEFORE execution.
    // Using the post-execution heap would show the final (e.g. sorted) state as the start.
    const initialArray: { id: string; value: number }[] =
      preExecValues.length > 0
        ? preExecIds.map((id, i) => ({ id, value: preExecValues[i] }))
        : (finalPrimary !== "_arr" && this.heap.has(finalPrimary)
            ? this.heap.get(finalPrimary).values.map((value, i) => ({ id: this.heap.get(finalPrimary).entryIds[i], value }))
            : safeIds.map((id, i) => ({ id, value: inputValues[i] })));

    // Collect all named secondary arrays for side-by-side visualisation
    const allArrays: Record<string, { id: string; value: number }[]> = {};
    for (const p of mainFn.params) {
      if (!p.name || !p.typeSpec.isVector) continue;
      if (p.name === finalPrimary) continue; // primary is shown via dsSnapshot
      if (!this.heap.has(p.name)) continue;
      const pArr = this.heap.get(p.name);
      allArrays[p.name] = pArr.values.map((v, i) => ({ id: pArr.entryIds[i], value: v }));
    }

    // For non-main entry functions expose array and scalar params as detected inputs
    // so the UI renders editable input fields for all of them
    if (mainFn.name !== "main") {
      const paramInputs: DetectedInput[] = mainFn.params
        .filter(p => {
          if (!p.name) return false;
          // The primary array/vector param is edited via the main array input
          // field (fed by inputValues/entryIds); interpret() never reads
          // cinOverrides for it (it explicitly skips p.name === heapId when
          // seeding secondary vector params below), so listing it here would
          // be a dead control that looks editable but has no effect.
          if (p.name === finalPrimary) return false;
          if (p.typeSpec.isMatrix || p.typeSpec.isVector) return true;
          if (p.typeSpec.isArray) return false;
          // Not an input: a pre-filled field would be fed back and go stale
          return p.typeSpec.isString || fromArray(p.name) === undefined;
        })
        .map(p => {
          if (p.typeSpec.isMatrix) {
            const rows = matrixOverrides?.[p.name!] ?? [];
            return {
              name:   p.name!,
              kind:   "matrix" as const,
              values: [],
              rows:   rows.length > 0 ? rows : [[0,0,0],[0,0,0],[0,0,0]],
            };
          }
          if (p.typeSpec.isVector) {
            return {
              name:   p.name!,
              kind:   "array" as const,
              values: this.cinOverrides.get(p.name!) ?? [],
            };
          }
          if (p.typeSpec.isString) {
            return {
              name:   p.name!,
              kind:   "string" as const,
              values: [],
              text:   stringOverrides?.[p.name!] ?? "",
            };
          }
          // Scalar param
          return {
            name:   p.name!,
            kind:   "scalar" as const,
            values: [this.cinOverrides.get(p.name!)?.[0] ?? inputValues[0] ?? 5],
          };
        });
      if (paramInputs.length > 0) detectedInputs = paramInputs;
    }

    return {
      ok: this.ops.length > 0,
      ops: this.ops,
      initialArray,
      primaryArray: finalPrimary,
      entryCount: initialArray.length,
      fnName: mainFn.name,
      error: arr ? undefined : "No array found",
      hasArrayInput,
      detectedInputs,
      outputLines: this.outputLines,
      allArrays,
    };
  }

  private fail(msg: string): InterpretResult {
    return { ok: false, ops: [], initialArray: [], primaryArray: "_arr", entryCount: 0, fnName: "", error: msg, detectedInputs: [], outputLines: [], hasArrayInput: false };
  }

  /** Extract user-editable inputs from main()'s initial declarations */
  private extractDetectedInputs(program: Program): DetectedInput[] {
    const mainFn = program.functions.find(f => f.name === "main");
    // Headless entry (no main): params are surfaced as inputs after execution
    // (see the paramInputs block in interpret), which knows the primary array.
    if (!mainFn) return [];

    // Pass 1: collect all variable declarations (name → isVector/isString flag)
    const vectorVars = new Set<string>();
    const stringVars = new Set<string>();
    const scalarVars = new Map<string, number>();      // name → value if initialised
    const arrayVars  = new Map<string, number[]>();    // name → values if initialised
    const stringInitVars = new Map<string, string>();  // name → text if initialised

    for (const s of mainFn.body.body) {
      if (s.kind !== "VarDeclStmt") continue;
      const isVec = s.typeSpec?.isVector ?? false;
      const isStr = s.typeSpec?.isString ?? false;
      for (const d of s.declarators) {
        try {
          if (Array.isArray(d.init) && d.init.length > 0) {
            const vals = d.init.map(e => toNumber(this.evalExpr(e)));
            arrayVars.set(d.name, vals);
          } else if (isVec && d.init && !Array.isArray(d.init) && d.init.kind === "InitListExpr") {
            const vals = d.init.items.map(e => toNumber(this.evalExpr(e)));
            arrayVars.set(d.name, vals);
          } else if (isVec) {
            // uninitialized vector — may be populated via cin
            vectorVars.add(d.name);
          } else if (isStr && d.init && !Array.isArray(d.init) && d.init.kind === "StringLiteral") {
            stringInitVars.set(d.name, d.init.value);
          } else if (isStr) {
            // uninitialized string — may be populated via cin
            stringVars.add(d.name);
          } else if (d.init && !Array.isArray(d.init) && d.init.kind === "NumLiteral") {
            scalarVars.set(d.name, d.init.value);
          } else if (d.init && !Array.isArray(d.init)) {
            try {
              const v = toNumber(this.evalExpr(d.init));
              if (!isNaN(v)) scalarVars.set(d.name, v);
            } catch { /* skip */ }
          }
        } catch { /* skip */ }
      }
    }

    // Pass 2: scan all statements for `cin >> varName` or `cin << varName` patterns
    const cinVarOrder: string[] = [];
    const collectCinTargets = (expr: Expr): void => {
      if (expr.kind !== "BinaryExpr") return;
      if (expr.op !== ">>" && expr.op !== "<<") return;
      collectCinTargets(expr.left);  // recurse left (chained cin >> a >> b)
      if (expr.right.kind === "Identifier") cinVarOrder.push(expr.right.name);
    };
    const scanStmt = (s: Stmt): void => {
      if (s.kind === "ExprStmt") collectCinTargets(s.expr);
    };
    for (const s of mainFn.body.body) scanStmt(s);

    // Build result: initialised arrays/scalars first, then cin-injected vars
    const inputs: DetectedInput[] = [];
    const added = new Set<string>();

    // Initialised arrays (e.g. vector<int> v = {1,2,3})
    for (const [name, vals] of arrayVars) {
      if (!added.has(name)) { inputs.push({ name, kind: "array", values: vals }); added.add(name); }
    }
    // Initialised scalars
    for (const [name, val] of scalarVars) {
      if (!added.has(name)) { inputs.push({ name, kind: "scalar", values: [val] }); added.add(name); }
    }
    // Initialised strings
    for (const [name, text] of stringInitVars) {
      if (!added.has(name)) { inputs.push({ name, kind: "string", values: [], text }); added.add(name); }
    }
    // cin-injected variables (in order they appear in cin >> chain)
    for (const name of cinVarOrder) {
      if (added.has(name)) continue;
      // Determine kind: vector var → array, string var → string, otherwise scalar
      if (vectorVars.has(name)) {
        inputs.push({ name, kind: "array", values: [] });
      } else if (stringVars.has(name)) {
        inputs.push({ name, kind: "string", values: [], text: "" });
      } else {
        inputs.push({ name, kind: "scalar", values: [] });  // empty values → user must fill in
      }
      added.add(name);
    }

    return inputs;
  }

  private initMain(mainFn: FuncDecl, heapId: string, _fb: number[], _fbIds: string[]): void {
    for (const s of mainFn.body.body) {
      if (s.kind !== "VarDeclStmt") break;
      for (const d of s.declarators) {
        if (Array.isArray(d.init) && d.init.length > 0) {
          const vals = d.init.map((e) => { try { return toNumber(this.evalExpr(e)); } catch { return 0; } });
          const ids  = vals.map((_, i) => `n${i}`);
          this.heap.allocate(d.name, vals, ids);
          this.heap.allocate(heapId,  vals, ids);
          this.env.define(d.name, { type: "array", heapId: d.name });
          this.primaryArray = d.name;
          return;
        }
      }
    }
  }

  // ── Statements ────────────────────────────────────────────────────────────────

  private execBlock(stmts: readonly Stmt[]): void {
    this.env.push();
    try { for (const s of stmts) this.execStmt(s); }
    finally { this.env.pop(); }
  }

  private execStmt(stmt: Stmt): void {
    if (this.opCount >= MAX_STEPS) throw new BreakSignal();
    this.currentLine = stmt.line;
    switch (stmt.kind) {
      case "VarDeclStmt":  this.execVarDecl(stmt); break;
      case "ExprStmt": {
        const stmtVal = this.evalExpr(stmt.expr);
        // Capture non-void return values from top-level calls in main()
        if (stmtVal.type !== "void" && this.frames.length === 1 &&
            (stmt.expr.kind === "CallExpr" || stmt.expr.kind === "AssignExpr")) {
          const out = this.runtimeValueToString(stmtVal);
          if (out !== "") { this.outputLines.push(out); this.pushOp("call", [], `→ ${out}`, stmt.line); }
        }
        break;
      }
      case "BlockStmt":    this.execBlock(stmt.body); break;
      case "IfStmt":       this.execIf(stmt); break;
      case "ForStmt":      this.execFor(stmt); break;
      case "RangeForStmt": this.execRangeFor(stmt); break;
      case "WhileStmt":    this.execWhile(stmt); break;
      case "DoWhileStmt":  this.execDoWhile(stmt); break;
      case "ReturnStmt":   throw new ReturnSignal(stmt.value ? this.evalExpr(stmt.value) : VOID);
      case "BreakStmt":    throw new BreakSignal();
      case "ContinueStmt": throw new ContinueSignal();
    }
  }

  private execVarDecl(stmt: VarDeclStmt): void {
    for (const d of stmt.declarators) {
      if (Array.isArray(d.init)) {
        const vals = d.init.map((e) => toNumber(this.evalExpr(e)));
        const ids  = vals.map((_, i) => `n${i}`);
        this.heap.allocate(d.name, vals, ids);
        this.env.define(d.name, { type: "array", heapId: d.name });
        if (!this.primaryArray) this.primaryArray = d.name;
      } else if (d.arraySize !== undefined) {
        const size = toNumber(this.evalExpr(d.arraySize));
        const vals = new Array(Math.max(0, size)).fill(0) as number[];
        this.heap.allocate(d.name, vals, vals.map((_, i) => `n${i}`));
        this.env.define(d.name, { type: "array", heapId: d.name });
      } else if (stmt.typeSpec?.isMatrix && d.ctorArgs && d.ctorArgs.length >= 1) {
        // vector<vector<int>> dp(rows, vector<int>(cols, fill))
        const rowCount = Math.max(0, toNumber(this.evalExpr(d.ctorArgs[0])));
        const proto    = d.ctorArgs.length >= 2 ? this.evalExpr(d.ctorArgs[1]) : undefined;
        const protoVals = proto?.type === "array" && this.heap.has(proto.heapId)
          ? this.heap.get(proto.heapId).values : [];
        const rowHeapIds: string[] = [];
        for (let r = 0; r < rowCount; r++) {
          const id = `${d.name}_row${r}`;
          rowHeapIds.push(id);
          this.heap.allocate(id, [...protoVals], protoVals.map((_, c) => `${d.name}_${r}_${c}`));
        }
        const matRef: MatrixRef = { type: "matrix", matrixId: d.name, rowHeapIds };
        this.env.define(d.name, matRef);
        this.matrixRefs.set(d.name, matRef);
      } else if (stmt.typeSpec?.isVector) {
        // std::vector<int> v  or  std::vector<int> v = {1,2,3} via InitListExpr
        // or  std::vector<int> v(count, fillVal) via constructor args
        let vals: number[] = [];
        if (d.ctorArgs && d.ctorArgs.length >= 1) {
          const count   = Math.max(0, toNumber(this.evalExpr(d.ctorArgs[0])));
          const fillVal = d.ctorArgs.length >= 2 ? toNumber(this.evalExpr(d.ctorArgs[1])) : 0;
          vals = new Array(count).fill(fillVal) as number[];
        } else if (d.init && !Array.isArray(d.init) && d.init.kind === "InitListExpr") {
          vals = d.init.items.map((e) => toNumber(this.evalExpr(e)));
        } else if (d.init && !Array.isArray(d.init)) {
          const v = this.evalExpr(d.init);
          if (v.type === "array") { this.env.define(d.name, v); continue; }
        }
        const ids = vals.map((_, i) => `${d.name}_${i}`);
        this.heap.allocate(d.name, vals, ids);
        this.env.define(d.name, { type: "array", heapId: d.name });
        if (!this.primaryArray) this.primaryArray = d.name;
        this.namedArrays.add(d.name);
      } else if (stmt.typeSpec?.isMap) {
        // std::unordered_map<int,int> m
        const map = new Map<number, number>();
        // set<int> s(nums.begin(), nums.end())
        if (d.ctorArgs?.length === 2) {
          const hid = this.findArrayHeapId(d.ctorArgs[0]);
          if (hid && this.heap.has(hid)) {
            const [from, to] = d.ctorArgs.map((a) => toNumber(this.evalExpr(a)));
            for (const v of this.heap.get(hid).values.slice(from, to)) map.set(v, v);
          }
        }
        this.hashmaps.set(d.name, map);
        this.env.define(d.name, { type: "map", mapId: d.name, isSet: !!stmt.typeSpec.typeName?.endsWith("set") });
      } else if (stmt.typeSpec?.isString) {
        // std::string s  or  std::string s = "abc" / other-string-expr
        const val = d.init && !Array.isArray(d.init) ? this.evalExpr(d.init) : strVal("");
        this.env.define(d.name, val.type === "str" || val.type === "char" ? strVal(this.valueToStr(val)) : strVal(""));
      } else if (d.init && !Array.isArray(d.init) && d.init.kind === "LambdaExpr") {
        // function<int(int)> dfs = [&](int i)->int { ... };
        // Register as a named user function so recursive calls via callUser() work
        const lambda = d.init as LambdaExpr;
        const funcDecl: FuncDecl = {
          kind: "FuncDecl",
          name: d.name,
          returnType: { base: "int" },
          params: lambda.params,
          body: lambda.body,
          line: lambda.line,
        };
        this.functionRegistry.set(d.name, funcDecl);
        this.env.define(d.name, intVal(0)); // placeholder so variable exists
      } else {
        const val = d.init ? this.evalExpr(d.init) : intVal(0);
        this.env.define(d.name, val);
        // Track "int tmp = arr[j]" so we can later detect arr[j+1] = tmp as a swap
        if (d.init?.kind === "IndexExpr") {
          const arrRef = this.evalExpr(d.init.object);
          const idx    = toNumber(this.evalExpr(d.init.index));
          if (arrRef.type === "array" && this.heap.has(arrRef.heapId)) {
            try {
              const elem = this.heap.getElement(arrRef.heapId, idx);
              this.pendingTmpName = d.name;
              this.pendingTmpSrc  = { heapId: arrRef.heapId, index: idx, origValue: elem.value, origEntryId: elem.entryId };
            } catch { /* out of bounds */ }
          }
        }
      }
    }
  }

  private execIf(stmt: IfStmt): void {
    // Push a header op so the if-line is always highlighted
    const opsBefore = this.ops.length;
    this.pushOp("compare", [], "condition", stmt.line);
    const result = toBool(this.evalExpr(stmt.condition));
    // If the condition evaluation emitted its own compare op, drop the redundant header
    if (this.ops.length > opsBefore + 1) { this.ops.splice(opsBefore, 1); this.opCount--; }
    if (result) this.execStmt(stmt.consequent);
    else if (stmt.alternate) this.execStmt(stmt.alternate);
  }

  private execFor(stmt: ForStmt): void {
    this.env.push();
    // In matrix-only functions (no 1D primary array), skip the placeholder loop-check op.
    // Matrix cell compare/write ops generated during body execution carry the highlights.
    const skipLoopCheckOp = this.primaryArray === null && this.matrixRefs.size > 0;
    try {
      if (stmt.init) this.execStmt(stmt.init);
      while (true) {
        if (stmt.condition) {
          // Push a header op so the for-line is highlighted each iteration
          const opsBefore = this.ops.length;
          if (!skipLoopCheckOp) this.pushOp("compare", [], "loop check", stmt.line);
          const condResult = toBool(this.evalExpr(stmt.condition));
          // Drop redundant header if condition emitted a more specific op
          if (!skipLoopCheckOp && this.ops.length > opsBefore + 1) { this.ops.splice(opsBefore, 1); this.opCount--; }
          if (!condResult) break;
        }
        try { this.execStmt(stmt.body); }
        catch (e) {
          if (e instanceof BreakSignal)    break;
          if (e instanceof ContinueSignal) { if (stmt.update) this.evalExpr(stmt.update); continue; }
          throw e;
        }
        if (stmt.update) this.evalExpr(stmt.update);
      }
    } finally { this.env.pop(); }
  }

  private execRangeFor(stmt: RangeForStmt): void {
    // Evaluate the container expression to get its heapId
    const containerVal = this.evalExpr(stmt.container);
    // for (auto& row : matrix) — bind the element to each row's array ref
    if (containerVal.type === "matrix") {
      this.env.push();
      try {
        for (const rowId of containerVal.rowHeapIds) {
          this.env.push();
          try {
            this.env.define(stmt.elemName, { type: "array", heapId: rowId });
            this.execStmt(stmt.body);
          } catch (e) {
            this.env.pop();
            if (e instanceof BreakSignal)    break;
            if (e instanceof ContinueSignal) continue;
            throw e;
          }
          this.env.pop();
        }
      } finally { this.env.pop(); }
      return;
    }
    if (containerVal.type === "map") {
      const { mapId, isSet } = containerVal;
      for (let it = this.iterFrom(mapId, -Infinity, 1); it.key !== Infinity; it = this.iterFrom(mapId, it.key, 1)) {
        this.pushOp("compare", [], `range-for ${stmt.elemName}=${it.key}`, stmt.line, this.primaryArray ?? "_arr");
        this.env.push();
        try {
          // a set yields its key; a map yields an entry with .first / .second
          this.env.define(stmt.elemName, isSet ? intVal(it.key) : it);
          this.execStmt(stmt.body);
        } catch (e) {
          if (e instanceof BreakSignal) break;
          if (!(e instanceof ContinueSignal)) throw e;
        } finally { this.env.pop(); }
      }
      return;
    }
    if (containerVal.type !== "array") return; // not a known array — skip silently
    const heapId = containerVal.heapId;
    if (!this.heap.has(heapId)) return;
    const arr = this.heap.get(heapId);
    const len = arr.values.length;

    this.env.push();
    const prevCtx = this.rangeForCtx;
    try {
      for (let i = 0; i < len; i++) {
        this.rangeForCtx = { heapId, index: i };
        this.pushOp("compare", [i], `range-for ${stmt.elemName}=${arr.values[i]}`, stmt.line, heapId);
        this.env.push();
        try {
          this.env.define(stmt.elemName, intVal(arr.values[i]));
          this.execStmt(stmt.body);
        } catch (e) {
          if (e instanceof BreakSignal)    { this.env.pop(); break; }
          if (e instanceof ContinueSignal) { this.env.pop(); continue; }
          this.env.pop();
          throw e;
        }
        this.env.pop();
      }
    } finally { this.rangeForCtx = prevCtx; this.env.pop(); }
  }

  private execWhile(stmt: WhileStmt): void {
    const skipLoopCheckOp = this.primaryArray === null && this.matrixRefs.size > 0;
    while (true) {
      // Push a header op so the while-line is highlighted each iteration
      const opsBefore = this.ops.length;
      if (!skipLoopCheckOp) this.pushOp("compare", [], "loop check", stmt.line);
      const condResult = toBool(this.evalExpr(stmt.condition));
      // Drop redundant header if condition emitted a more specific op
      if (!skipLoopCheckOp && this.ops.length > opsBefore + 1) { this.ops.splice(opsBefore, 1); this.opCount--; }
      if (!condResult) break;
      try { this.execStmt(stmt.body); }
      catch (e) {
        if (e instanceof BreakSignal)    break;
        if (e instanceof ContinueSignal) continue;
        throw e;
      }
    }
  }

  private execDoWhile(stmt: DoWhileStmt): void {
    do {
      try { this.execStmt(stmt.body); }
      catch (e) {
        if (e instanceof BreakSignal)    break;
        if (e instanceof ContinueSignal) continue;
        throw e;
      }
    } while (toBool(this.evalExpr(stmt.condition)));
  }

  // ── Expressions ───────────────────────────────────────────────────────────────

  private evalExpr(expr: Expr): RuntimeValue {
    switch (expr.kind) {
      case "NumLiteral":    return intVal(expr.value);
      case "BoolLiteral":   return boolVal(expr.value);
      case "NullLiteral":   return intVal(0);
      case "StringLiteral": return strVal(expr.value);
      case "CharLiteral":   return charVal(expr.value);
      case "Identifier": {
        // C/C++ built-in constants
        if (expr.name === "INT_MIN"   || expr.name === "INT32_MIN")  return intVal(-2147483648);
        if (expr.name === "INT_MAX"   || expr.name === "INT32_MAX")  return intVal(2147483647);
        if (expr.name === "LLONG_MIN" || expr.name === "INT64_MIN")  return intVal(Number.MIN_SAFE_INTEGER);
        if (expr.name === "LLONG_MAX" || expr.name === "INT64_MAX")  return intVal(Number.MAX_SAFE_INTEGER);
        if (expr.name === "true")  return boolVal(true);
        if (expr.name === "false") return boolVal(false);
        if (expr.name === "nullptr" || expr.name === "NULL") return intVal(0);
        return this.env.get(expr.name) ?? intVal(0);
      }
      case "BinaryExpr":    return this.evalBinary(expr);
      case "UnaryExpr":     return this.evalUnary(expr);
      case "PostfixExpr":   return this.evalPostfix(expr);
      case "AssignExpr":    return this.evalAssign(expr);
      case "IndexExpr":     return this.evalIndex(expr);
      case "CallExpr":      return this.evalCall(expr);
      case "MemberExpr":    return this.evalMember(expr);
      case "TernaryExpr":   return toBool(this.evalExpr(expr.condition))
                              ? this.evalExpr(expr.consequent)
                              : this.evalExpr(expr.alternate);
      case "InitListExpr": {
        // Allocate as a temporary heap array and return its ref
        if (expr.items.length === 0) return VOID;
        const vals = expr.items.map(e => toNumber(this.evalExpr(e)));
        const tmpId = `__tmp_${this.opCount}`;
        const ids   = vals.map((_, i) => `${tmpId}_${i}`);
        this.heap.allocate(tmpId, vals, ids);
        return { type: "array", heapId: tmpId };
      }
      case "LambdaExpr":    return intVal(0); // handled at VarDecl site
    }
  }

  private evalBinary(expr: BinaryExpr): RuntimeValue {
    if (expr.op === "&&") return boolVal(toBool(this.evalExpr(expr.left)) && toBool(this.evalExpr(expr.right)));
    if (expr.op === "||") return boolVal(toBool(this.evalExpr(expr.left)) || toBool(this.evalExpr(expr.right)));

    // ── cin / cout stream operators ──────────────────────────────────────────
    // `cin >> a >> b >> c`  is parsed as ((cin >> a) >> b) >> c (left-assoc)
    // Walk the left chain and inject values for each terminal identifier/variable.
    if (expr.op === ">>" || expr.op === "<<") {
      return this.evalStreamChain(expr);
    }

    // Suppress per-element access ops during comparison — evalBinary pushes its own compare op
    const isCmpOp = ["<",">","<=",">=","==","!="].includes(expr.op);
    if (isCmpOp) this.suppressAccessOp = true;
    const lv = this.evalExpr(expr.left);
    const rv = this.evalExpr(expr.right);
    if (isCmpOp) this.suppressAccessOp = false;

    // ── std::string operators: concatenation and lexicographic comparison ────
    if (lv.type === "str" || rv.type === "str") {
      return this.evalStringBinary(expr.op, lv, rv);
    }

    const l = toNumber(lv);
    const r = toNumber(rv);

    const isCmp = isCmpOp;
    if (isCmp) {
      const li = this.getArrayIndex(expr.left);
      const ri = this.getArrayIndex(expr.right);
      if (li !== null || ri !== null) {
        const heapId = li?.heapId ?? ri?.heapId ?? this.primaryArray;
        if (heapId) {
          const idxs = [li?.index ?? -1, ri?.index ?? -1].filter((x) => x >= 0);
          this.pushOp("compare", idxs, `Compare ${l}, ${r}`, expr.line, heapId);
        }
      }
    }
    switch (expr.op) {
      case "+":  return intVal(l + r);
      case "-":  return intVal(l - r);
      case "*":  return intVal(l * r);
      case "/":  return intVal(r !== 0 ? Math.trunc(l / r) : 0);
      case "%":  return intVal(r !== 0 ? l % r : 0);
      case "<":  return boolVal(l < r);
      case ">":  return boolVal(l > r);
      case "<=": return boolVal(l <= r);
      case ">=": return boolVal(l >= r);
      case "==": return boolVal(l === r);
      case "!=": return boolVal(l !== r);
    }
    return intVal(0);
  }

  /** Renders a RuntimeValue as text for string concatenation/comparison (str/char/int/bool). */
  private valueToStr(v: RuntimeValue): string {
    if (v.type === "str")  return v.v;
    if (v.type === "char") return String.fromCharCode(v.v);
    if (v.type === "int")  return String(v.v);
    if (v.type === "bool") return v.v ? "true" : "false";
    return "";
  }

  /** std::string binary operators: `+` concatenates, comparisons are lexicographic. */
  private evalStringBinary(op: BinaryOp, lv: RuntimeValue, rv: RuntimeValue): RuntimeValue {
    const ls = this.valueToStr(lv);
    const rs = this.valueToStr(rv);
    switch (op) {
      case "+":  return strVal(ls + rs);
      case "==": return boolVal(ls === rs);
      case "!=": return boolVal(ls !== rs);
      case "<":  return boolVal(ls < rs);
      case ">":  return boolVal(ls > rs);
      case "<=": return boolVal(ls <= rs);
      case ">=": return boolVal(ls >= rs);
    }
    return strVal(ls);
  }

  /** Format a RuntimeValue as a display string for output */
  private runtimeValueToString(val: RuntimeValue): string {
    if (val.type === "void")    return "";
    if (val.type === "bool")    return val.v ? "true" : "false";
    if (val.type === "int")     return String(val.v);
    if (val.type === "char")    return String.fromCharCode(val.v);
    if (val.type === "str")     return val.v.replace(/\\n/g, "").replace(/\\t/g, "\t");
    if (val.type === "array") {
      if (!this.heap.has(val.heapId)) return "[]";
      const arr = this.heap.get(val.heapId);
      return `[${arr.values.join(", ")}]`;
    }
    if (val.type === "matrix") {
      const rows = val.rowHeapIds.map(hid =>
        this.heap.has(hid) ? `[${this.heap.get(hid).values.join(", ")}]` : "[]"
      );
      return `[${rows.join(", ")}]`;
    }
    if (val.type === "map") {
      const m = this.hashmaps.get(val.mapId);
      if (!m) return "{}";
      const entries = Array.from(m.entries()).map(([k, v]) => `${k}:${v}`).join(", ");
      return `{${entries}}`;
    }
    return String(toNumber(val));
  }

  /**
   * Handle `cin >> a >> b` (right-side injection) and `cout << x` (no-op/output).
   * The chain is left-associative: BinaryExpr(BinaryExpr(cin, >>, a), >>, b)
   */
  private evalStreamChain(root: BinaryExpr): RuntimeValue {
    // Collect all the "target" operands by unwinding the left chain
    const targets: Expr[] = [];
    let node: Expr = root;
    while (node.kind === "BinaryExpr" && (node.op === ">>" || node.op === "<<")) {
      targets.unshift(node.right);
      node = node.left;
    }
    // node is now the stream object (cin, cout, std::cin, std::cout, …)
    const streamName = node.kind === "Identifier" ? node.name
      : node.kind === "MemberExpr" ? node.member : "";

    // Detect direction: >> = input (cin), << = output (cout)
    const isCout = root.op === "<<" || streamName === "cout" || streamName === "cerr";

    if (isCout) {
      // ── cout << expr1 << expr2 ... ──────────────────────────────────────
      const parts: string[] = [];
      for (const target of targets) {
        try {
          const val = this.evalExpr(target);
          const str = this.runtimeValueToString(val);
          if (str !== "" && str !== "\n" && str !== "\\n") parts.push(str);
        } catch { parts.push("?"); }
      }
      const line = parts.join(" ");
      if (line.trim() !== "") {
        this.outputLines.push(line);
        this.pushOp("call", [], `→ ${line}`, root.line);
      }
      return VOID;
    }

    // ── cin >> varName ──────────────────────────────────────────────────────
    for (const target of targets) {
      const varName = target.kind === "Identifier" ? target.name : null;
      if (!varName) continue;

      // Check if the variable is an array or std::string in the environment
      let isArrayVar = false;
      let isStringVar = false;
      try {
        const v = this.env.get(varName);
        isArrayVar = v?.type === "array";
        isStringVar = v?.type === "str";
      } catch { /* not yet defined */ }

      if (isStringVar) {
        const text = this.cinStringOverrides.get(varName) ?? "";
        this.env.set(varName, strVal(text));
        this.pushOp("write", [], `cin >> ${varName} = "${text}"`, root.line);
        continue;
      }

      const override = this.cinOverrides.get(varName);
      if (override !== undefined) {
        if (isArrayVar || override.length > 1) {
          // Inject as heap array (vector/array variable or multi-value override)
          const vals = override.length > 0 ? override : [0];
          const ids = vals.map((_, i) => `${varName}_${i}`);
          this.heap.allocate(varName, vals, ids);
          this.env.define(varName, { type: "array", heapId: varName });
          if (!this.primaryArray || this.primaryArray === "_arr") this.primaryArray = varName;
          this.pushOp("write", [], `cin >> ${varName} = [${vals.join(",")}]`, root.line, varName);
        } else {
          // Inject as scalar
          this.env.define(varName, intVal(override[0]));
        }
      }
    }
    return VOID;
  }

  private evalMember(expr: MemberExpr): RuntimeValue {
    if (expr.member === "npos") return intVal(-1);
    // it->first / it->second on a map iterator
    if (expr.member === "first" || expr.member === "second") {
      const it = this.evalExpr(expr.object);
      if (it.type === "iter") {
        return intVal(expr.member === "first" ? it.key : this.hashmaps.get(it.mapId)?.get(it.key) ?? 0);
      }
    }
    return intVal(0);
  }

  /** Iterator at the smallest key above `key` (dir 1) or the largest below it (dir -1),
   *  in sorted order as std::set / std::map walk. */
  private iterFrom(mapId: string, key: number, dir: 1 | -1): IterValue {
    const keys = [...(this.hashmaps.get(mapId)?.keys() ?? [])].filter((k) => (k - key) * dir > 0);
    const next = dir === 1 ? Math.min(Infinity, ...keys) : keys.length ? Math.max(...keys) : key;
    return { type: "iter", mapId, key: next };
  }

  private stepValue(v: RuntimeValue, dir: 1 | -1): RuntimeValue {
    return v.type === "iter" ? this.iterFrom(v.mapId, v.key, dir) : intVal(toNumber(v) + dir);
  }

  private evalUnary(expr: UnaryExpr): RuntimeValue {
    if (expr.op === "++" || expr.op === "--") {
      const next = this.stepValue(this.evalExpr(expr.operand), expr.op === "++" ? 1 : -1);
      this.setLValue(expr.operand, next);
      return next;
    }
    if (expr.op === "*") {
      const v = this.evalExpr(expr.operand);
      return v.type === "iter" ? intVal(v.key) : v;
    }
    if (expr.op === "-")  return intVal(-toNumber(this.evalExpr(expr.operand)));
    if (expr.op === "!")  return boolVal(!toBool(this.evalExpr(expr.operand)));
    return this.evalExpr(expr.operand);
  }

  private evalPostfix(expr: PostfixExpr): RuntimeValue {
    const value = this.evalExpr(expr.operand);
    const old = value.type === "iter" ? value : intVal(toNumber(value));
    this.setLValue(expr.operand, this.stepValue(old, expr.op === "++" ? 1 : -1));
    return old;
  }

  private evalAssign(expr: AssignExpr): RuntimeValue {
    let val = this.evalExpr(expr.value);
    if (expr.op !== "=") {
      const curVal = this.evalExpr(expr.target);
      if (expr.op === "+=" && (curVal.type === "str" || val.type === "str")) {
        val = strVal(this.valueToStr(curVal) + this.valueToStr(val));
      } else {
        const cur = toNumber(curVal);
        const rhs = toNumber(val);
        switch (expr.op) {
          case "+=": val = intVal(cur + rhs); break;
          case "-=": val = intVal(cur - rhs); break;
          case "*=": val = intVal(cur * rhs); break;
          case "/=": val = intVal(rhs !== 0 ? Math.trunc(cur / rhs) : 0); break;
          case "%=": val = intVal(rhs !== 0 ? cur % rhs : 0); break;
        }
      }
    }
    this.setLValue(expr.target, val, expr.value);
    return val;
  }

  /** When true, evalIndex suppresses its own access op (comparison context handles it). */
  private suppressAccessOp = false;

  private evalIndex(expr: IndexExpr): RuntimeValue {
    const arr = this.evalExpr(expr.object);
    if (arr.type === "str") {
      const idx = toNumber(this.evalExpr(expr.index));
      const code = arr.v.charCodeAt(idx);
      return charVal(isNaN(code) ? 0 : code);
    }
    if (arr.type === "matrix") {
      // matrix[row] → returns an ArrayRef for that row
      const rowIdx = toNumber(this.evalExpr(expr.index));
      const rowHeapId = arr.rowHeapIds[rowIdx];
      if (!rowHeapId || !this.heap.has(rowHeapId)) return intVal(0);
      return { type: "array", heapId: rowHeapId };
    }
    if (arr.type === "array") {
      const idx = toNumber(this.evalExpr(expr.index));
      try {
        const elem = this.heap.getElement(arr.heapId, idx);
        // Emit an "active" compare op when reading a primary-array element in a non-comparison context
        // (comparison contexts set suppressAccessOp=true and push their own compare op)
        const isMatrixRow = /^.+_row\d+$/.test(arr.heapId);
        if (!this.suppressAccessOp && (arr.heapId === this.primaryArray || isMatrixRow)) {
          this.pushOp("compare", [idx], `[${idx}] = ${elem.value}`, expr.line, arr.heapId);
        }
        return intVal(elem.value);
      } catch { return intVal(0); }
    }
    if (arr.type === "map") {
      const key = toNumber(this.evalExpr(expr.index));
      return intVal(this.hashmaps.get(arr.mapId)?.get(key) ?? 0);
    }
    return intVal(0);
  }

  private evalCall(expr: CallExpr): RuntimeValue {
    const callee = expr.callee;

    // std::free_fn(...) parses as MemberExpr(object=std); route to free-function dispatch below,
    // not the method branch (which would eval `std` as a container and return VOID).
    const isStdNs = callee.kind === "MemberExpr"
      && callee.object.kind === "Identifier"
      && callee.object.name === "std"
      && this.env.get("std") === undefined;

    // Method call: obj.method(args) or obj->method(args)
    if (callee.kind === "MemberExpr" && !isStdNs) {
      const objVal  = this.evalExpr(callee.object);
      const method  = callee.member;

      // ── 2D Matrix methods ──────────────────────────────────────────────────
      if (objVal.type === "matrix") {
        switch (method) {
          case "size": case "length": return intVal(objVal.rowHeapIds.length);
          case "empty": return boolVal(objVal.rowHeapIds.length === 0);
        }
        return intVal(0);
      }

      // ── std::string methods ─────────────────────────────────────────────────
      if (objVal.type === "str") {
        const s = objVal.v;
        switch (method) {
          case "length": case "size": return intVal(s.length);
          case "empty":  return boolVal(s.length === 0);
          case "clear":  this.mutateStringVar(callee.object, ""); return VOID;
          case "at": case "operator[]": {
            const idx = toNumber(this.evalExpr(expr.args[0]));
            return charVal(s.charCodeAt(idx) || 0);
          }
          case "front": return charVal(s.charCodeAt(0) || 0);
          case "back":  return charVal(s.charCodeAt(s.length - 1) || 0);
          case "substr": {
            const pos = toNumber(this.evalExpr(expr.args[0]));
            const len = expr.args.length > 1 ? toNumber(this.evalExpr(expr.args[1])) : undefined;
            return strVal(len !== undefined ? s.substr(pos, len) : s.substring(pos));
          }
          case "find": {
            const needle = this.valueToStr(this.evalExpr(expr.args[0]));
            const from = expr.args.length > 1 ? toNumber(this.evalExpr(expr.args[1])) : 0;
            return intVal(s.indexOf(needle, from)); // -1 when not found (== string::npos)
          }
          case "push_back": {
            const c = this.valueToStr(this.evalExpr(expr.args[0]));
            this.mutateStringVar(callee.object, s + c);
            return VOID;
          }
          case "append": case "operator+=": {
            const add = this.valueToStr(this.evalExpr(expr.args[0]));
            this.mutateStringVar(callee.object, s + add);
            return VOID;
          }
          case "pop_back": this.mutateStringVar(callee.object, s.slice(0, -1)); return VOID;
          case "compare": {
            const other = this.valueToStr(this.evalExpr(expr.args[0]));
            return intVal(s < other ? -1 : s > other ? 1 : 0);
          }
          case "c_str": case "data": return strVal(s);
        }
        return VOID;
      }

      // ── Array / vector methods ─────────────────────────────────────────────
      if (objVal.type === "array") {
        const hid = objVal.heapId;
        switch (method) {
          case "size": case "length": return intVal(this.heap.has(hid) ? this.heap.size(hid) : 0);
          case "empty": return boolVal(!this.heap.has(hid) || this.heap.size(hid) === 0);
          case "begin": return intVal(0);
          case "end":   return intVal(this.heap.has(hid) ? this.heap.size(hid) : 0);
          case "push_back": case "emplace_back": {
            if (expr.args.length > 0) {
              const argVal = this.evalExpr(expr.args[0]);
              if (argVal.type === "array" && this.heap.has(argVal.heapId)) {
                // 2D push_back: snapshot the row and record in matrix2D
                const rowVals = [...this.heap.get(argVal.heapId).values];
                const existing = this.matrix2D.get(hid) ?? [];
                this.matrix2D.set(hid, [...existing, rowVals]);
                this.pushOp("write", [], `push_back(row[${existing.length}])`, expr.line, hid);
              } else {
                const v = toNumber(argVal);
                if (this.heap.has(hid)) {
                  const sz    = this.heap.size(hid);
                  const newId = `${hid}_${sz}`;
                  const cur   = this.heap.get(hid);
                  this.heap.allocate(hid, [...cur.values, v], [...cur.entryIds, newId]);
                  this.pushOp("write", [sz], `push_back(${v})`, expr.line, hid);
                }
              }
            }
            return VOID;
          }
          case "at": {
            const idx = toNumber(this.evalExpr(expr.args[0]));
            try { return intVal(this.heap.getElement(hid, idx).value); } catch { return intVal(0); }
          }
          case "front": return this.heap.has(hid) && this.heap.size(hid) > 0 ? intVal(this.heap.getElement(hid, 0).value) : intVal(0);
          case "back":  {
            const sz = this.heap.has(hid) ? this.heap.size(hid) : 0;
            return sz > 0 ? intVal(this.heap.getElement(hid, sz - 1).value) : intVal(0);
          }
        }
      }

      // ── Map / set methods ──────────────────────────────────────────────────
      if (objVal.type === "map") {
        const mid = objVal.mapId;
        const map = this.hashmaps.get(mid) ?? new Map<number, number>();
        this.hashmaps.set(mid, map);
        switch (method) {
          case "find": {
            const key = toNumber(this.evalExpr(expr.args[0]));
            const found = map.has(key);
            this.pushOp("compare", [], `map.find(${key}) → ${found ? "found" : "not found"}`, expr.line, this.primaryArray ?? "_arr");
            return { type: "iter", mapId: mid, key: found ? key : Infinity };
          }
          case "end":   return { type: "iter", mapId: mid, key: Infinity };
          case "begin": return this.iterFrom(mid, -Infinity, 1);
          case "size": return intVal(map.size);
          case "empty": return boolVal(map.size === 0);
          case "count": {
            const key = toNumber(this.evalExpr(expr.args[0]));
            return intVal(map.has(key) ? 1 : 0);
          }
          case "insert": case "emplace": {
            if (expr.args.length >= 2) {
              const k = toNumber(this.evalExpr(expr.args[0]));
              const v = toNumber(this.evalExpr(expr.args[1]));
              map.set(k, v);
              this.pushOp("write", [], `map.insert(${k}, ${v})`, expr.line, this.primaryArray ?? "_arr");
            } else if (expr.args.length === 1) {
              // unordered_set/set: single-arg insert, key doubles as value
              const k = toNumber(this.evalExpr(expr.args[0]));
              map.set(k, k);
              this.pushOp("write", [], `set.insert(${k})`, expr.line, this.primaryArray ?? "_arr");
            }
            return VOID;
          }
          case "erase": {
            const arg = this.evalExpr(expr.args[0]);
            const key = toNumber(arg);
            map.delete(key);
            return arg.type === "iter" ? this.iterFrom(mid, key, 1) : VOID; // it = s.erase(it)
          }
          case "operator[]": case "at": {
            const key = toNumber(this.evalExpr(expr.args[0]));
            return intVal(map.get(key) ?? 0);
          }
        }
      }

      // ── Try direct method name in function registry ────────────────────────
      if (this.functionRegistry.has(method)) {
        return this.callUser(method, expr.args, expr.line);
      }

      // Fallthrough: cout, endl, etc. — no-op
      return VOID;
    }

    const name = this.calleeName(callee);
    // vector<T>(count, fill) temporary — parser strips the template args
    if (name === "vector" || name === "std::vector") {
      const count   = expr.args.length >= 1 ? Math.max(0, toNumber(this.evalExpr(expr.args[0]))) : 0;
      const fillVal = expr.args.length >= 2 ? toNumber(this.evalExpr(expr.args[1])) : 0;
      const tmpId   = `__vec${this.tmpVecSeq++}`;
      const vals    = new Array(count).fill(fillVal) as number[];
      this.heap.allocate(tmpId, vals, vals.map((_, i) => `${tmpId}_${i}`));
      return { type: "array", heapId: tmpId };
    }
    if (name === "swap" || name === "std::swap") {
      if (expr.args.length >= 2) {
        const ai = this.getArrayIndex(expr.args[0]);
        const bi = this.getArrayIndex(expr.args[1]);
        if (ai && bi && ai.heapId === bi.heapId) {
          this.heap.swap(ai.heapId, ai.index, bi.index);
          const a = this.heap.get(ai.heapId);
          this.pushOp("swap", [ai.index, bi.index],
            `Swap ${a.values[ai.index]}, ${a.values[bi.index]}`, expr.line, ai.heapId);
          return VOID;
        }
        const va = this.evalExpr(expr.args[0]);
        const vb = this.evalExpr(expr.args[1]);
        this.setLValue(expr.args[0], vb);
        this.setLValue(expr.args[1], va);
      }
      return VOID;
    }
    if (name === "reverse" || name === "std::reverse") {
      // std::reverse(first, last): iterators eval to indices, last is exclusive
      const hid = this.findArrayHeapId(expr.args[0]) ?? this.findArrayHeapId(expr.args[1]);
      if (hid && this.heap.has(hid)) {
        let lo = toNumber(this.evalExpr(expr.args[0]));
        let hi = toNumber(this.evalExpr(expr.args[1])) - 1;
        while (lo < hi) {
          this.heap.swap(hid, lo, hi);
          const a = this.heap.get(hid);
          this.pushOp("swap", [lo, hi], `Reverse: swap ${a.values[lo]}, ${a.values[hi]}`, expr.line, hid);
          lo++; hi--;
        }
      }
      return VOID;
    }
    if (name === "abs" || name === "fabs") return intVal(Math.abs(toNumber(this.evalExpr(expr.args[0]))));
    if (name === "min" || name === "std::min") return intVal(Math.min(toNumber(this.evalExpr(expr.args[0])), toNumber(this.evalExpr(expr.args[1]))));
    if (name === "max" || name === "std::max") return intVal(Math.max(toNumber(this.evalExpr(expr.args[0])), toNumber(this.evalExpr(expr.args[1]))));
    if (name === "size" || name === "std::size") {
      const arg = expr.args.length > 0 ? this.evalExpr(expr.args[0]) : VOID;
      if (arg.type === "array" && this.heap.has(arg.heapId)) return intVal(this.heap.size(arg.heapId));
      if (arg.type === "matrix") return intVal(arg.rowHeapIds.length);
      return intVal(0);
    }
    if (name === "to_string") return strVal(this.valueToStr(this.evalExpr(expr.args[0])));
    if (name === "stoi" || name === "atoi") return intVal(parseInt(this.valueToStr(this.evalExpr(expr.args[0])), 10) || 0);
    if (name === "tolower") return charVal(String.fromCharCode(toNumber(this.evalExpr(expr.args[0]))).toLowerCase().charCodeAt(0));
    if (name === "toupper") return charVal(String.fromCharCode(toNumber(this.evalExpr(expr.args[0]))).toUpperCase().charCodeAt(0));
    if (name === "isalpha")  return boolVal(/[a-zA-Z]/.test(String.fromCharCode(toNumber(this.evalExpr(expr.args[0])))));
    if (name === "isdigit")  return boolVal(/[0-9]/.test(String.fromCharCode(toNumber(this.evalExpr(expr.args[0])))));
    if (name === "islower")  return boolVal(/[a-z]/.test(String.fromCharCode(toNumber(this.evalExpr(expr.args[0])))));
    if (name === "isupper")  return boolVal(/[A-Z]/.test(String.fromCharCode(toNumber(this.evalExpr(expr.args[0])))));
    if (name.includes("printf") || name.includes("cout") || name.includes("endl") || name.includes("cout")) return VOID;
    return this.callUser(name, expr.args, expr.line);
  }

  /** Finds the array heapId referenced anywhere inside an iterator expression (nums.begin(), nums.end()+k, ...). */
  private findArrayHeapId(e: Expr | undefined): string | undefined {
    if (!e) return undefined;
    try { const v = this.evalExpr(e); if (v.type === "array") return v.heapId; } catch { /* keep descending */ }
    const anyE = e as any;
    for (const key of ["object", "callee", "left", "right"]) {
      const r = this.findArrayHeapId(anyE[key]);
      if (r) return r;
    }
    return undefined;
  }

  /** Rebinds a string-typed variable after an in-place mutation (push_back, append, ...). */
  private mutateStringVar(objectExpr: Expr, newStr: string): void {
    if (objectExpr.kind === "Identifier") this.env.set(objectExpr.name, strVal(newStr));
  }

  // ── LValue assignment ─────────────────────────────────────────────────────────

  private setLValue(target: Expr, val: RuntimeValue, srcExpr?: Expr): void {
    if (target.kind === "Identifier") {
      if (val.type === "array" && this.heap.has(val.heapId)) {
        // Deep-copy semantics: C++ vector assignment copies all elements
        const src = this.heap.get(val.heapId);
        const existingRef = this.env.get(target.name);
        const dstHeapId = existingRef?.type === "array" ? existingRef.heapId : target.name;
        this.heap.allocate(dstHeapId, [...src.values], src.entryIds.map((_, i) => `${dstHeapId}_${i}`));
        this.env.set(target.name, { type: "array", heapId: dstHeapId });
      } else {
        this.env.set(target.name, val);
      }
      if (srcExpr?.kind === "IndexExpr") {
        const arrRef = this.evalExpr(srcExpr.object);
        const idx    = toNumber(this.evalExpr(srcExpr.index));
        if (arrRef.type === "array" && this.heap.has(arrRef.heapId)) {
          try {
            const elem = this.heap.getElement(arrRef.heapId, idx);
            this.pendingTmpName = target.name;
            this.pendingTmpSrc  = { heapId: arrRef.heapId, index: idx, origValue: elem.value, origEntryId: elem.entryId };
          } catch { /* out of bounds */ }
        }
      }
      return;
    }
    if (target.kind === "IndexExpr") {
      const arrRef = this.evalExpr(target.object);
      const idx    = toNumber(this.evalExpr(target.index));

      // ── HashMap assignment: map[key] = val ─────────────────────────────────
      if (arrRef.type === "map") {
        const map = this.hashmaps.get(arrRef.mapId) ?? new Map<number, number>();
        map.set(idx, toNumber(val));
        this.hashmaps.set(arrRef.mapId, map);
        this.pushOp("write", [], `map[${idx}] = ${toNumber(val)}`, target.line, this.primaryArray ?? "_arr");
        return;
      }

      // ── std::string char assignment: s[idx] = 'x' ───────────────────────────
      if (arrRef.type === "str") {
        const ch = this.valueToStr(val).charAt(0) || "\0";
        const s = arrRef.v;
        const newStr = s.substring(0, idx) + ch + s.substring(idx + 1);
        if (target.object.kind === "Identifier") this.env.set(target.object.name, strVal(newStr));
        this.pushOp("write", [], `s[${idx}] = '${ch}'`, target.line, this.primaryArray ?? "_arr");
        return;
      }

      if (arrRef.type !== "array") return;
      const heapId = arrRef.heapId;
      const value  = toNumber(val);

      // Detect "arr[j] = tmp" completing a swap: only when the write just before it
      // was arr[tmpSlot] = arr[j]. Otherwise (shifting, merging) it is a plain write.
      let w = this.ops.length - 1;
      while (this.ops[w]?.kind === "call") w--; // skip the "→ value" echo of the last statement
      const prev = this.ops[w];
      if (srcExpr?.kind === "Identifier"
          && this.pendingTmpName === srcExpr.name
          && this.pendingTmpSrc?.heapId === heapId
          && this.pendingTmpSrc.index !== idx
          && this.pendingTmpSrc.origValue === value
          && prev?.kind === "write" && prev.arrayId === heapId
          && prev.indices[0] === this.pendingTmpSrc.index && prev.indices[1] === idx) {
        const si = this.pendingTmpSrc.index;
        const { origValue, origEntryId } = this.pendingTmpSrc;
        this.pendingTmpName = null;
        this.pendingTmpSrc  = null;
        // Restore si to its original value/entryId (undo the intermediate write arr[si]=arr[idx])
        this.heap.setElement(heapId, si, origValue, origEntryId);
        // Now perform clean swap: si↔idx
        this.heap.swap(heapId, si, idx);
        // Pop the intermediate write op (arr[si] <- arr[idx]); the swap replaces it
        this.ops.splice(w, 1);
        this.opCount--;
        const a = this.heap.get(heapId);
        this.pushOp("swap", [si, idx], `Swap ${a.values[si]}, ${a.values[idx]}`,
          target.line > 0 ? target.line : this.currentLine, heapId);
        return;
      }

      // Cross-position copy: arr[i] = arr[j]
      if (srcExpr?.kind === "IndexExpr") {
        const srcRef = this.evalExpr(srcExpr.object);
        if (srcRef.type === "array" && srcRef.heapId === heapId) {
          const si      = toNumber(this.evalExpr(srcExpr.index));
          const srcEnt  = this.heap.getElement(heapId, si).entryId;
          this.heap.setElement(heapId, idx, value, srcEnt);
          this.pushOp("write", [idx, si], `arr[${idx}] <- arr[${si}]=${value}`, target.line, heapId);
          return;
        }
      }

      this.heap.setElement(heapId, idx, value);
      this.pushOp("write", [idx], `arr[${idx}] = ${value}`, target.line, heapId);
    }
  }

  // ── User function calls ───────────────────────────────────────────────────────

  private callUser(name: string, argExprs: Expr[], line: number): RuntimeValue {
    const fn = this.functionRegistry.get(name);
    if (!fn) return intVal(0);
    if (this.callDepth >= 50) { this.pushOp("error", [], `Stack overflow: ${name}()`); return intVal(0); }

    const argVals = argExprs.map((e) => this.evalExpr(e));

    // Build call tree node
    const parentNodeId = this.callPathIds.length > 0 ? this.callPathIds[this.callPathIds.length - 1] : null;
    const nodeId = `${name}_${this.callTreeNodes.length}`;
    const argStr = argVals.map(v => toNumber(v)).join(", ");
    const treeNode: CallTreeNode = {
      id:       nodeId,
      label:    `${name}(${argStr})`,
      parentId: parentNodeId,
      depth:    this.callDepth,
      done:     false,
    };
    this.callTreeNodes.push(treeNode);
    this.callPathIds.push(nodeId);

    this.callDepth++;
    if (this.frameLine.length > 0) this.frameLine[this.frameLine.length - 1] = line; // freeze caller's line at the call site
    this.frames.push(name);
    this.env.push();
    this.frameScopeStart.push(this.env.scopeDepth() - 1);
    this.frameLine.push(line);
    fn.params.forEach((p, i) => { if (p.name) this.env.define(p.name, argVals[i] ?? intVal(0)); });
    this.pushOp("call", [], `call ${name}(${argStr})`, line);

    let result: RuntimeValue = VOID;
    try { this.execBlock(fn.body.body); }
    catch (e) {
      if (e instanceof ReturnSignal) result = e.value;
      else if (!(e instanceof BreakSignal) && !(e instanceof ContinueSignal)) throw e;
    } finally {
      this.env.pop();
      this.frames.pop();
      this.frameScopeStart.pop();
      this.frameLine.pop();
      this.callDepth--;
      treeNode.done     = true;
      treeNode.returnVal = toNumber(result);
      this.callPathIds.pop();
    }
    return result;
  }

  // ── Helpers ───────────────────────────────────────────────────────────────────

  private getArrayIndex(expr: Expr): { heapId: string; index: number } | null {
    if (expr.kind !== "IndexExpr") return null;
    const arr = this.evalExpr(expr.object);
    if (arr.type !== "array" || !this.heap.has(arr.heapId)) return null;
    const idx = toNumber(this.evalExpr(expr.index));
    if (idx < 0 || idx >= this.heap.size(arr.heapId)) return null;
    return { heapId: arr.heapId, index: idx };
  }

  /** Expand a non-scalar runtime value into plain display data for the
   *  Variables / Call Stack panels. Refs only name heap/hashmap slots, so
   *  they have to be dereferenced here where that storage lives. */
  private displayValue = (val: RuntimeValue): unknown => {
    switch (val.type) {
      case "char":   return String.fromCharCode(val.v);
      case "array":  return this.heap.has(val.heapId) ? [...this.heap.get(val.heapId).values] : undefined;
      case "matrix": return val.rowHeapIds.map((hid) => (this.heap.has(hid) ? [...this.heap.get(hid).values] : []));
      case "map": {
        const m = this.hashmaps.get(val.mapId);
        return m ? Array.from(m.entries()).map(([key, value]) => ({ key, value })) : undefined;
      }
      case "pointer": return `→[${val.index}]`;
      default:        return undefined; // void — nothing to show
    }
  };

  private calleeName(callee: Expr): string {
    if (callee.kind === "Identifier") return callee.name;
    if (callee.kind === "MemberExpr") {
      const member = callee.member;
      // If the method is directly registered (e.g. twoSum extracted from class), use it
      if (this.functionRegistry.has(member)) return member;
      const obj = callee.object.kind === "Identifier" ? callee.object.name : "";
      return obj ? `${obj}::${member}` : member;
    }
    return "";
  }

  private pushOp(kind: OpKind, indices: number[], message: string, line?: number, heapId?: string): void {
    if (this.opCount >= MAX_STEPS) return;
    this.opCount++;
    // Inside a range-for body, ops with no indices keep the current element lit.
    if (indices.length === 0 && this.rangeForCtx) {
      indices = [this.rangeForCtx.index];
      heapId = heapId ?? this.rangeForCtx.heapId;
    }
    const aid = heapId ?? this.primaryArray ?? "_arr";
    let vals: number[] = [];
    if (this.heap.has(aid)) {
      try { vals = indices.map((i) => this.heap.getElement(aid, i).value); } catch { /* ok */ }
    }
    const resolvedLine = line ?? this.currentLine;
    if (this.frameLine.length > 0) this.frameLine[this.frameLine.length - 1] = resolvedLine;
    const callStack: CallStackFrame[] = this.frames.map((functionName, i) => {
      const start = this.frameScopeStart[i] ?? 0;
      const end = i + 1 < this.frameScopeStart.length ? this.frameScopeStart[i + 1] : this.env.scopeDepth();
      return { functionName, line: this.frameLine[i] ?? resolvedLine, variables: this.env.snapshotRange(start, end, this.displayValue) };
    });
    // Snapshot all hashmap states so the renderer can visualize them
    const hashmapSnapshot: Record<string, Array<{ key: number; value: number }>> = {};
    for (const [name, map] of this.hashmaps) {
      hashmapSnapshot[name] = Array.from(map.entries()).map(([key, value]) => ({ key, value }));
    }
    const vars: Record<string, unknown> = { ...this.env.snapshot(this.displayValue), __hashmaps__: hashmapSnapshot };
    if (this.callTreeNodes.length > 0) {
      vars.__callTree__ = this.callTreeNodes.map(n => ({
        id: n.id, label: n.label, parentId: n.parentId,
        depth: n.depth, done: n.done, returnVal: n.returnVal,
      }));
      vars.__callPath__ = [...this.callPathIds];
    }
    // Named local arrays (snapshot via env → heapId, supports aliasing like prevRow = currentRow)
    if (this.namedArrays.size > 0) {
      const namedArrSnap: Array<{ name: string; values: number[] }> = [];
      const seenHeapIds = new Set<string>([this.primaryArray ?? ""]);
      for (const name of this.namedArrays) {
        if (this.matrix2D.has(name)) continue; // 2D matrix shown separately
        const envRef = this.env.get(name);
        // Fall back to direct heap lookup when the variable is out of scope
        // (e.g. outer-loop "loop check" fires before the body scope is pushed,
        //  so currentRow/prevRow are not in env but their heap entries persist)
        const hid2 = envRef?.type === "array" ? envRef.heapId
                   : this.heap.has(name)      ? name
                   : null;
        if (!hid2 || seenHeapIds.has(hid2)) continue;
        seenHeapIds.add(hid2);
        if (!this.heap.has(hid2)) continue;
        const arr2 = this.heap.get(hid2);
        if (arr2.values.length === 0) continue; // skip empty placeholders
        namedArrSnap.push({ name, values: [...arr2.values] });
      }
      if (namedArrSnap.length > 0) vars.__namedArrays__ = namedArrSnap;
    }
    // 2D matrix snapshots (push_back-built matrices)
    if (this.matrix2D.size > 0) {
      vars.__matrix2D__ = [...this.matrix2D.entries()].map(([name, rows]) => ({
        name, rows: rows.map(r => [...r]),
      }));
    }
    // Parameter matrix snapshots (vector<vector<int>>& param matrices)
    if (this.matrixRefs.size > 0) {
      const matrixSnaps: Array<{ name: string; rows: number[][] }> = [];
      for (const [name, matRef] of this.matrixRefs) {
        const rows = matRef.rowHeapIds.map(hid =>
          this.heap.has(hid) ? [...this.heap.get(hid).values] : []
        );
        matrixSnaps.push({ name, rows });
      }
      vars.__matrices__ = matrixSnaps;
    }
    this.ops.push({
      kind, line: resolvedLine, arrayId: aid, indices, values: vals,
      message, variables: vars, callStack,
      viz: this.buildVizForStep(),
    });
  }

  /** Per-step viz hints: static widgets/pointerRoles reused as-is, only window
   *  indices and aggregate values are recomputed from the live env — O(pairs). */
  private buildVizForStep(): VizHints | undefined {
    if (this.vizProfile.off || this.vizEmpty) return undefined;

    let regions: VizHints["regions"];
    const win = this.vizProfile.window;
    if (win) {
      const leftVal = this.env.get(win.left);
      const rightVal = this.env.get(win.right);
      if (leftVal?.type === "int" && rightVal?.type === "int" && leftVal.v <= rightVal.v) {
        const target = this.primaryArray;
        if (target) {
          regions = [{ kind: "window", target, fromIndex: leftVal.v, toIndex: rightVal.v, dimOutside: true }];
        }
      }
    }

    let aggregates: Record<string, string | number> | undefined;
    if (this.vizProfile.aggregates.length > 0) {
      const agg: Record<string, string | number> = {};
      for (const name of this.vizProfile.aggregates) {
        const v = this.env.get(name);
        if (v?.type === "int") agg[name] = v.v;
        else if (v?.type === "bool") agg[name] = v.v ? 1 : 0;
      }
      if (Object.keys(agg).length > 0) aggregates = agg;
    }

    return {
      version: 1,
      regions,
      aggregates,
      pointerRoles: Object.keys(this.vizProfile.pointerRoles).length > 0
        ? (this.vizProfile.pointerRoles as VizHints["pointerRoles"])
        : undefined,
      widgets: this.vizWidgets.length > 0 ? this.vizWidgets : undefined,
    };
  }
}
