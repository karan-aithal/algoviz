import type {
  Program, FuncDecl, Stmt, Expr,
  VarDeclStmt, IfStmt, ForStmt, WhileStmt, DoWhileStmt,
  BinaryExpr, UnaryExpr, PostfixExpr,
  AssignExpr, IndexExpr, CallExpr,
} from "../ast/ASTNode";import type { RuntimeValue } from "./Value";
import { intVal, boolVal, strVal, VOID, toNumber, toBool } from "./Value";
import { Environment } from "./Environment";
import { Heap } from "./HeapArray";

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
  callStack: string[];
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
}

export interface DetectedInput {
  name:   string;
  kind:   "array" | "scalar";
  values: number[];
}

// ── Control-flow signals ───────────────────────────────────────────────────────

class ReturnSignal {
  readonly value: RuntimeValue;
  constructor(value: RuntimeValue) { this.value = value; }
}
class BreakSignal    {}
class ContinueSignal {}

const MAX_STEPS = 2000;

// ── Interpreter ────────────────────────────────────────────────────────────────

export class CppInterpreter {
  private env    = new Environment();
  private heap   = new Heap();
  private ops:   InterpretedOp[] = [];
  private opCount = 0;
  private primaryArray: string | null = null;
  private currentLine = 0;
  private frames: string[] = [];
  private callDepth = 0;
  private functionRegistry = new Map<string, FuncDecl>();
  private pendingTmpName: string | null = null;
  private pendingTmpSrc:  { heapId: string; index: number; origValue: number; origEntryId: string } | null = null;
  /** HashMap storage: mapId → Map<key, value> */
  private hashmaps = new Map<string, Map<number, number>>();

  /** cin/input overrides: varName → values to inject on cin >> varName */
  private cinOverrides = new Map<string, number[]>();
  /** Lines captured from cout << ... statements and function return values */
  private outputLines: string[] = [];

  // ── Entry point ──────────────────────────────────────────────────────────────

  interpret(program: Program, inputValues: number[], entryIds: string[], cinOverrides?: Record<string, number[]>): InterpretResult {
    this.ops      = [];
    this.opCount  = 0;
    this.frames   = [];
    this.callDepth= 0;
    this.hashmaps.clear();
    this.outputLines = [];
    this.cinOverrides.clear();
    if (cinOverrides) {
      for (const [name, vals] of Object.entries(cinOverrides)) {
        this.cinOverrides.set(name, vals);
      }
    }
    this.functionRegistry.clear();
    for (const fn of program.functions) this.functionRegistry.set(fn.name, fn);

    const detectedInputs = this.extractDetectedInputs(program);

    const mainFn = program.functions.find((f) => f.name === "main") ?? program.functions[0];
    if (!mainFn) return this.fail("No function definitions found.");

    const arrayParam = mainFn.params.find((p) => p.typeSpec.isArray);
    const sizeParam  = mainFn.params.find((p) => !p.typeSpec.isArray && p.name);
    const heapId     = arrayParam?.name || "_arr";
    this.primaryArray = heapId;

    const safeIds = entryIds.length === inputValues.length
      ? entryIds : inputValues.map((_, i) => `n${i}`);
    this.heap.allocate(heapId, inputValues, safeIds);

    this.env = new Environment();
    this.env.push();
    if (arrayParam?.name) this.env.define(arrayParam.name, { type: "array", heapId });
    if (sizeParam?.name)  this.env.define(sizeParam.name,  intVal(inputValues.length));
    if (mainFn.name === "main") this.initMain(mainFn, heapId, inputValues, safeIds);

    this.frames = [mainFn.name];
    try {
      this.execBlock(mainFn.body.body);
    } catch (e) {
      if (e instanceof ReturnSignal) { /* ok */ }
      else if (!(e instanceof BreakSignal) && !(e instanceof ContinueSignal)) {
        this.pushOp("error", [], `Error: ${e instanceof Error ? e.message : String(e)}`);
      }
    } finally {
      this.frames = [];
      this.env.pop();
    }

    const finalPrimary = this.primaryArray ?? heapId;
    const arr = this.heap.has(finalPrimary) ? this.heap.get(finalPrimary)
              : this.heap.has(heapId)       ? this.heap.get(heapId)
              : null;

    // Build initialArray from the heap that was actually visualised
    const heapArr = arr && this.heap.has(finalPrimary) ? this.heap.get(finalPrimary) : null;
    const initialArray = heapArr
      ? heapArr.values.map((value, i) => ({ id: heapArr.entryIds[i], value }))
      : safeIds.map((id, i) => ({ id, value: inputValues[i] }));

    return {
      ok: this.ops.length > 0,
      ops: this.ops,
      initialArray,
      primaryArray: finalPrimary,
      entryCount: initialArray.length,
      fnName: mainFn.name,
      error: arr ? undefined : "No array found",
      detectedInputs,
      outputLines: this.outputLines,
    };
  }

  private fail(msg: string): InterpretResult {
    return { ok: false, ops: [], initialArray: [], primaryArray: "_arr", entryCount: 0, fnName: "", error: msg, detectedInputs: [], outputLines: [] };
  }

  /** Extract user-editable inputs from main()'s initial declarations */
  private extractDetectedInputs(program: Program): DetectedInput[] {
    const mainFn = program.functions.find(f => f.name === "main");
    if (!mainFn) return [];

    // Pass 1: collect all variable declarations (name → isVector flag)
    const vectorVars = new Set<string>();
    const scalarVars = new Map<string, number>();      // name → value if initialised
    const arrayVars  = new Map<string, number[]>();    // name → values if initialised

    for (const s of mainFn.body.body) {
      if (s.kind !== "VarDeclStmt") continue;
      const isVec = s.typeSpec?.isVector ?? false;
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
    // cin-injected variables (in order they appear in cin >> chain)
    for (const name of cinVarOrder) {
      if (added.has(name)) continue;
      // Determine kind: vector var → array, otherwise scalar
      const kind = vectorVars.has(name) ? "array" : "scalar";
      inputs.push({ name, kind, values: [] });  // empty values → user must fill in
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
      } else if (stmt.typeSpec?.isVector) {
        // std::vector<int> v  or  std::vector<int> v = {1,2,3} via InitListExpr
        let vals: number[] = [];
        if (d.init && !Array.isArray(d.init) && d.init.kind === "InitListExpr") {
          vals = d.init.items.map((e) => toNumber(this.evalExpr(e)));
        } else if (d.init && !Array.isArray(d.init)) {
          const v = this.evalExpr(d.init);
          if (v.type === "array") { this.env.define(d.name, v); continue; }
        }
        const ids = vals.map((_, i) => `${d.name}_${i}`);
        this.heap.allocate(d.name, vals, ids);
        this.env.define(d.name, { type: "array", heapId: d.name });
        if (!this.primaryArray) this.primaryArray = d.name;
      } else if (stmt.typeSpec?.isMap) {
        // std::unordered_map<int,int> m
        this.hashmaps.set(d.name, new Map<number, number>());
        this.env.define(d.name, { type: "map", mapId: d.name });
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
    try {
      if (stmt.init) this.execStmt(stmt.init);
      while (true) {
        if (stmt.condition) {
          // Push a header op so the for-line is highlighted each iteration
          const opsBefore = this.ops.length;
          this.pushOp("compare", [], "loop check", stmt.line);
          const condResult = toBool(this.evalExpr(stmt.condition));
          // Drop redundant header if condition emitted a more specific op
          if (this.ops.length > opsBefore + 1) { this.ops.splice(opsBefore, 1); this.opCount--; }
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

  private execWhile(stmt: WhileStmt): void {
    while (true) {
      // Push a header op so the while-line is highlighted each iteration
      const opsBefore = this.ops.length;
      this.pushOp("compare", [], "loop check", stmt.line);
      const condResult = toBool(this.evalExpr(stmt.condition));
      // Drop redundant header if condition emitted a more specific op
      if (this.ops.length > opsBefore + 1) { this.ops.splice(opsBefore, 1); this.opCount--; }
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
      case "Identifier":    return this.env.get(expr.name) ?? intVal(0);
      case "BinaryExpr":    return this.evalBinary(expr);
      case "UnaryExpr":     return this.evalUnary(expr);
      case "PostfixExpr":   return this.evalPostfix(expr);
      case "AssignExpr":    return this.evalAssign(expr);
      case "IndexExpr":     return this.evalIndex(expr);
      case "CallExpr":      return this.evalCall(expr);
      case "MemberExpr":    return intVal(0);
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
    const l = toNumber(this.evalExpr(expr.left));
    const r = toNumber(this.evalExpr(expr.right));
    if (isCmpOp) this.suppressAccessOp = false;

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

  /** Format a RuntimeValue as a display string for output */
  private runtimeValueToString(val: RuntimeValue): string {
    if (val.type === "void")    return "";
    if (val.type === "bool")    return val.v ? "true" : "false";
    if (val.type === "int")     return String(val.v);
    if (val.type === "str")     return val.v.replace(/\\n/g, "").replace(/\\t/g, "\t");
    if (val.type === "array") {
      if (!this.heap.has(val.heapId)) return "[]";
      const arr = this.heap.get(val.heapId);
      return `[${arr.values.join(", ")}]`;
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

      const override = this.cinOverrides.get(varName);
      if (override !== undefined) {
        // Check if the variable is an array/vector in the environment
        let isArrayVar = false;
        try { const v = this.env.get(varName); isArrayVar = v?.type === "array"; } catch { /* not yet defined */ }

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

  private evalUnary(expr: UnaryExpr): RuntimeValue {
    if (expr.op === "++") { const v = toNumber(this.evalExpr(expr.operand)); this.setLValue(expr.operand, intVal(v + 1)); return intVal(v + 1); }
    if (expr.op === "--") { const v = toNumber(this.evalExpr(expr.operand)); this.setLValue(expr.operand, intVal(v - 1)); return intVal(v - 1); }
    if (expr.op === "-")  return intVal(-toNumber(this.evalExpr(expr.operand)));
    if (expr.op === "!")  return boolVal(!toBool(this.evalExpr(expr.operand)));
    return this.evalExpr(expr.operand);
  }

  private evalPostfix(expr: PostfixExpr): RuntimeValue {
    const old = toNumber(this.evalExpr(expr.operand));
    this.setLValue(expr.operand, intVal(expr.op === "++" ? old + 1 : old - 1));
    return intVal(old);
  }

  private evalAssign(expr: AssignExpr): RuntimeValue {
    let val = this.evalExpr(expr.value);
    if (expr.op !== "=") {
      const cur = toNumber(this.evalExpr(expr.target));
      const rhs = toNumber(val);
      switch (expr.op) {
        case "+=": val = intVal(cur + rhs); break;
        case "-=": val = intVal(cur - rhs); break;
        case "*=": val = intVal(cur * rhs); break;
        case "/=": val = intVal(rhs !== 0 ? Math.trunc(cur / rhs) : 0); break;
        case "%=": val = intVal(rhs !== 0 ? cur % rhs : 0); break;
      }
    }
    this.setLValue(expr.target, val, expr.value);
    return val;
  }

  /** When true, evalIndex suppresses its own access op (comparison context handles it). */
  private suppressAccessOp = false;

  private evalIndex(expr: IndexExpr): RuntimeValue {
    const arr = this.evalExpr(expr.object);
    if (arr.type === "array") {
      const idx = toNumber(this.evalExpr(expr.index));
      try {
        const elem = this.heap.getElement(arr.heapId, idx);
        // Emit an "active" compare op when reading a primary-array element in a non-comparison context
        // (comparison contexts set suppressAccessOp=true and push their own compare op)
        if (!this.suppressAccessOp && arr.heapId === this.primaryArray) {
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

    // Method call: obj.method(args) or obj->method(args)
    if (callee.kind === "MemberExpr") {
      const objVal  = this.evalExpr(callee.object);
      const method  = callee.member;

      // ── Array / vector methods ─────────────────────────────────────────────
      if (objVal.type === "array") {
        const hid = objVal.heapId;
        switch (method) {
          case "size": case "length": return intVal(this.heap.has(hid) ? this.heap.size(hid) : 0);
          case "empty": return boolVal(!this.heap.has(hid) || this.heap.size(hid) === 0);
          case "push_back": case "emplace_back": {
            if (expr.args.length > 0) {
              const v = toNumber(this.evalExpr(expr.args[0]));
              if (this.heap.has(hid)) {
                const sz   = this.heap.size(hid);
                const newId = `${hid}_${sz}`;
                // extend array by one
                const cur = this.heap.get(hid);
                this.heap.allocate(hid, [...cur.values, v], [...cur.entryIds, newId]);
                this.pushOp("write", [sz], `push_back(${v})`, expr.line, hid);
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
            return found ? intVal(1) : intVal(-1); // -1 = end sentinel
          }
          case "end":  return intVal(-1); // end sentinel
          case "begin": return intVal(0);
          case "size": return intVal(map.size);
          case "empty": return boolVal(map.size === 0);
          case "count": {
            const key = toNumber(this.evalExpr(expr.args[0]));
            return intVal(map.has(key) ? 1 : 0);
          }
          case "insert": {
            if (expr.args.length >= 2) {
              const k = toNumber(this.evalExpr(expr.args[0]));
              const v = toNumber(this.evalExpr(expr.args[1]));
              map.set(k, v);
              this.pushOp("write", [], `map.insert(${k}, ${v})`, expr.line, this.primaryArray ?? "_arr");
            }
            return VOID;
          }
          case "erase": {
            const key = toNumber(this.evalExpr(expr.args[0]));
            map.delete(key);
            return VOID;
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
    if (name === "abs" || name === "fabs") return intVal(Math.abs(toNumber(this.evalExpr(expr.args[0]))));
    if (name === "min" || name === "std::min") return intVal(Math.min(toNumber(this.evalExpr(expr.args[0])), toNumber(this.evalExpr(expr.args[1]))));
    if (name === "max" || name === "std::max") return intVal(Math.max(toNumber(this.evalExpr(expr.args[0])), toNumber(this.evalExpr(expr.args[1]))));
    if (name.includes("printf") || name.includes("cout") || name.includes("endl") || name.includes("cout")) return VOID;
    return this.callUser(name, expr.args, expr.line);
  }

  // ── LValue assignment ─────────────────────────────────────────────────────────

  private setLValue(target: Expr, val: RuntimeValue, srcExpr?: Expr): void {
    if (target.kind === "Identifier") {
      this.env.set(target.name, val);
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

      if (arrRef.type !== "array") return;
      const heapId = arrRef.heapId;
      const value  = toNumber(val);

      // Detect "arr[j] = tmp" completing a swap
      if (srcExpr?.kind === "Identifier"
          && this.pendingTmpName === srcExpr.name
          && this.pendingTmpSrc?.heapId === heapId
          && this.pendingTmpSrc.index !== idx) {
        const si = this.pendingTmpSrc.index;
        const { origValue, origEntryId } = this.pendingTmpSrc;
        this.pendingTmpName = null;
        this.pendingTmpSrc  = null;
        // Restore si to its original value/entryId (undo the intermediate write arr[si]=arr[idx])
        this.heap.setElement(heapId, si, origValue, origEntryId);
        // Now perform clean swap: si↔idx
        this.heap.swap(heapId, si, idx);
        // Pop the preceding intermediate write op (arr[si] <- arr[idx]) if present
        if (this.ops.length > 0 && this.ops[this.ops.length - 1].kind === "write") {
          this.ops.pop();
          this.opCount--;
        }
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
    this.callDepth++;
    this.frames.push(name);
    this.pushOp("call", [], `call ${name}()`, line);
    this.env.push();
    fn.params.forEach((p, i) => { if (p.name) this.env.define(p.name, argVals[i] ?? intVal(0)); });

    let result: RuntimeValue = VOID;
    try { this.execBlock(fn.body.body); }
    catch (e) {
      if (e instanceof ReturnSignal) result = e.value;
      else if (!(e instanceof BreakSignal) && !(e instanceof ContinueSignal)) throw e;
    } finally {
      this.env.pop();
      this.frames.pop();
      this.callDepth--;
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
    const aid = heapId ?? this.primaryArray ?? "_arr";
    let vals: number[] = [];
    if (this.heap.has(aid)) {
      try { vals = indices.map((i) => this.heap.getElement(aid, i).value); } catch { /* ok */ }
    }
    // Snapshot all hashmap states so the renderer can visualize them
    const hashmapSnapshot: Record<string, Array<{ key: number; value: number }>> = {};
    for (const [name, map] of this.hashmaps) {
      hashmapSnapshot[name] = Array.from(map.entries()).map(([key, value]) => ({ key, value }));
    }
    this.ops.push({
      kind, line: line ?? this.currentLine, arrayId: aid, indices, values: vals,
      message, variables: { ...this.env.snapshot(), __hashmaps__: hashmapSnapshot }, callStack: [...this.frames],
    });
  }
}
