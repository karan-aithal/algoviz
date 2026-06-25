import type {
  Program, FuncDecl, Stmt, Expr,
  VarDeclStmt, BlockStmt, IfStmt, ForStmt, WhileStmt, DoWhileStmt,
  ReturnStmt,
  BinaryExpr, UnaryExpr, PostfixExpr,
  AssignExpr, IndexExpr, CallExpr,
  Identifier,
} from "../ast/ASTNode";
import type { RuntimeValue } from "./Value";
import { intVal, boolVal, VOID, toNumber, toBool } from "./Value";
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
  ok:           boolean;
  ops:          InterpretedOp[];
  initialArray: { id: string; value: number }[];
  primaryArray: string;
  entryCount:   number;
  fnName:       string;
  error?:       string;
}

// ── Control-flow signals ───────────────────────────────────────────────────────

class ReturnSignal   { constructor(public readonly value: RuntimeValue) {} }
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
  private pendingTmpSrc:  { heapId: string; index: number } | null = null;

  // ── Entry point ──────────────────────────────────────────────────────────────

  interpret(program: Program, inputValues: number[], entryIds: string[]): InterpretResult {
    this.ops      = [];
    this.opCount  = 0;
    this.frames   = [];
    this.callDepth= 0;
    this.functionRegistry.clear();
    for (const fn of program.functions) this.functionRegistry.set(fn.name, fn);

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

    const arr = this.heap.has(heapId) ? this.heap.get(heapId) : null;
    return {
      ok: this.ops.length > 0,
      ops: this.ops,
      initialArray: safeIds.map((id, i) => ({ id, value: inputValues[i] })),
      primaryArray: heapId,
      entryCount: inputValues.length,
      fnName: mainFn.name,
      error: arr ? undefined : "No array found",
    };
  }

  private fail(msg: string): InterpretResult {
    return { ok: false, ops: [], initialArray: [], primaryArray: "_arr", entryCount: 0, fnName: "", error: msg };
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
      case "ExprStmt":     this.evalExpr(stmt.expr); break;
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
      } else {
        this.env.define(d.name, d.init ? this.evalExpr(d.init) : intVal(0));
      }
    }
  }

  private execIf(stmt: IfStmt): void {
    if (toBool(this.evalExpr(stmt.condition))) this.execStmt(stmt.consequent);
    else if (stmt.alternate) this.execStmt(stmt.alternate);
  }

  private execFor(stmt: ForStmt): void {
    this.env.push();
    try {
      if (stmt.init) this.execStmt(stmt.init);
      while (true) {
        if (stmt.condition && !toBool(this.evalExpr(stmt.condition))) break;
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
    while (toBool(this.evalExpr(stmt.condition))) {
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
      case "StringLiteral": return intVal(1);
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
    }
  }

  private evalBinary(expr: BinaryExpr): RuntimeValue {
    if (expr.op === "&&") return boolVal(toBool(this.evalExpr(expr.left)) && toBool(this.evalExpr(expr.right)));
    if (expr.op === "||") return boolVal(toBool(this.evalExpr(expr.left)) || toBool(this.evalExpr(expr.right)));

    const l = toNumber(this.evalExpr(expr.left));
    const r = toNumber(this.evalExpr(expr.right));
    const isCmp = ["<",">","<=",">=","==","!="].includes(expr.op);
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

  private evalIndex(expr: IndexExpr): RuntimeValue {
    const arr = this.evalExpr(expr.object);
    if (arr.type === "array") {
      try { return intVal(this.heap.getElement(arr.heapId, toNumber(this.evalExpr(expr.index))).value); }
      catch { return intVal(0); }
    }
    return intVal(0);
  }

  private evalCall(expr: CallExpr): RuntimeValue {
    const name = this.calleeName(expr.callee);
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
    if (name.includes("printf") || name.includes("cout") || name.includes("endl")) return VOID;
    return this.callUser(name, expr.args, expr.line);
  }

  // ── LValue assignment ─────────────────────────────────────────────────────────

  private setLValue(target: Expr, val: RuntimeValue, srcExpr?: Expr): void {
    if (target.kind === "Identifier") {
      this.env.set(target.name, val);
      if (srcExpr?.kind === "IndexExpr") {
        const arrRef = this.evalExpr(srcExpr.object);
        const idx    = toNumber(this.evalExpr(srcExpr.index));
        if (arrRef.type === "array") {
          this.pendingTmpName = target.name;
          this.pendingTmpSrc  = { heapId: arrRef.heapId, index: idx };
        }
      }
      return;
    }
    if (target.kind === "IndexExpr") {
      const arrRef = this.evalExpr(target.object);
      const idx    = toNumber(this.evalExpr(target.index));
      if (arrRef.type !== "array") return;
      const heapId = arrRef.heapId;
      const value  = toNumber(val);

      // Detect "arr[j] = tmp" completing a swap
      if (srcExpr?.kind === "Identifier"
          && this.pendingTmpName === srcExpr.name
          && this.pendingTmpSrc?.heapId === heapId
          && this.pendingTmpSrc.index !== idx) {
        const si = this.pendingTmpSrc.index;
        this.heap.swap(heapId, si, idx);
        this.pendingTmpName = null;
        this.pendingTmpSrc  = null;
        const a = this.heap.get(heapId);
        this.pushOp("swap", [si, idx], `Swap ${a.values[idx]}, ${a.values[si]}`, target.line, heapId);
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
      const obj = callee.object.kind === "Identifier" ? callee.object.name : "";
      return obj ? `${obj}::${callee.member}` : callee.member;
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
    this.ops.push({
      kind, line: line ?? this.currentLine, arrayId: aid, indices, values: vals,
      message, variables: this.env.snapshot(), callStack: [...this.frames],
    });
  }
}
