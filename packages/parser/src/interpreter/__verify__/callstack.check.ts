import { Lexer } from "../../lexer/Lexer";
import { CppParser } from "../../parser/CppParser";
import { CppInterpreter } from "../CppInterpreter";
import type { InterpretedOp } from "../CppInterpreter";

function run(src: string, arr: number[] = [], cin?: Record<string, number[]>) {
  const program = new CppParser(new Lexer(src).tokenize()).parse();
  const ids = arr.map((_, i) => `n${i}`);
  return new CppInterpreter().interpret(program, arr, ids, cin, undefined, src).ops;
}

/** Last op at the tallest call-stack depth — i.e. one where the callee has
 *  already advanced past the call site, not the `call` op itself. */
function deepest(ops: InterpretedOp[]): InterpretedOp {
  return ops.reduce((a, b) => (b.callStack.length >= a.callStack.length ? b : a), ops[0]);
}

// ── Recursion: every frame carries its own name, line and locals ───────────────
// Entry point is the first function, so the driver has to come first.
const rec = run(`
int solve(vector<int>& v) {
    int total = 0;
    for (int i = 0; i < 3; i++) { total = total + helper(v, i); }
    return total;
}
int helper(vector<int>& v, int i) {
    int local = v[i] * 2;
    return local;
}`, [5, 6, 7]);

const nested = deepest(rec);
console.assert(nested.callStack.length >= 2, `nested frames: got ${nested.callStack.length}`);
console.assert(
  nested.callStack[0].functionName === "solve" && nested.callStack[1].functionName === "helper",
  `frame order root→current: got ${nested.callStack.map((f) => f.functionName).join(",")}`,
);

// Each frame reports a distinct source line (caller frozen at its call site).
const [callerFrame, calleeFrame] = nested.callStack;
console.assert(callerFrame.line !== calleeFrame.line, `frames share a line: ${callerFrame.line}`);

// Frame isolation: the caller's `total` must NOT leak into the callee's frame,
// and the callee's `local` must NOT leak back into the caller's.
console.assert("total" in callerFrame.variables, `caller lost its own local: ${JSON.stringify(callerFrame.variables)}`);
console.assert(!("total" in calleeFrame.variables), `caller local leaked into callee: ${JSON.stringify(calleeFrame.variables)}`);
console.assert(!("local" in callerFrame.variables), `callee local leaked into caller: ${JSON.stringify(callerFrame.variables)}`);

// ── Arrays / vectors are expanded, not dropped ────────────────────────────────
console.assert(
  Array.isArray(calleeFrame.variables.v),
  `vector param missing from frame: ${JSON.stringify(calleeFrame.variables)}`,
);
console.assert(
  JSON.stringify(calleeFrame.variables.v) === JSON.stringify([5, 6, 7]),
  `vector contents: got ${JSON.stringify(calleeFrame.variables.v)}`,
);

// Local vector declared inside a function shows up too.
const localVec = run(`int f() { vector<int> a(3, 0); a[1] = 9; return a[1]; }`);
const withVec = localVec.find((o) => Array.isArray(o.callStack[0]?.variables.a));
console.assert(withVec !== undefined, "local vector never appeared in a frame");
console.assert(
  JSON.stringify(withVec!.callStack[0].variables.a) === JSON.stringify([0, 9, 0]),
  `local vector contents: got ${JSON.stringify(withVec?.callStack[0].variables.a)}`,
);

// ── Maps expand to key/value pairs ────────────────────────────────────────────
const mapSrc = run(`int f(vector<int>& v) {
    unordered_map<int,int> seen;
    for (int i = 0; i < 2; i++) { seen[v[i]] = i; }
    return 0;
}`, [4, 8]);
const withMap = mapSrc.find((o) => Array.isArray(o.callStack[0]?.variables.seen) &&
                                   (o.callStack[0].variables.seen as unknown[]).length > 0);
console.assert(withMap !== undefined, "map never appeared in a frame");
console.assert(
  JSON.stringify(withMap!.callStack[0].variables.seen) === JSON.stringify([{ key: 4, value: 0 }]),
  `map contents: got ${JSON.stringify(withMap?.callStack[0].variables.seen)}`,
);

// Stack unwinds: last op is back to a single frame.
const last = rec[rec.length - 1];
console.assert(last.callStack.length === 1, `stack did not unwind: ${last.callStack.length} frames`);

console.log("callstack.check: done");
