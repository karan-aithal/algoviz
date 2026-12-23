import type { Entry } from "@algoviz/core/models/Entry";
import type { IAlgorithm } from "@algoviz/algorithms/IAlgorithm";
import { BubbleSort } from "@algoviz/algorithms/array/bubble-sort/BubbleSort";
import { SelectionSort } from "@algoviz/algorithms/array/selection-sort/SelectionSortAlgorithm";
import { InsertionSort } from "@algoviz/algorithms/array/insertion-sort/InsertionSortAlgorithm";
import { QuickSort } from "@algoviz/algorithms/array/quick-sort/QuickSortAlgorithm";
import { MergeSort } from "@algoviz/algorithms/array/merge-sort/MergeSortAlgorithm";
import { LinearSearch } from "@algoviz/algorithms/array/linear-search/LinearSearchAlgorithm";
import { TwoSum } from "@algoviz/algorithms/hashmap/two-sum/TwoSum";
import { Dedup } from "@algoviz/algorithms/hashset/dedup/Dedup";
import { LongestConsecutive } from "@algoviz/algorithms/hashset/longest-consecutive";
import { Intersection } from "@algoviz/algorithms/hashset/intersection";
import { TopKFrequent } from "@algoviz/algorithms/hashmap/top-k-frequent";
import { GroupAnagrams } from "@algoviz/algorithms/hashmap/group-anagrams";
import { SlidingWindow } from "@algoviz/algorithms/array/sliding-window";
import { BinarySearch } from "@algoviz/algorithms/array/binary-search";
import { Kadane } from "@algoviz/algorithms/array/kadane";
import { AlgorithmRunner } from "@algoviz/algorithms/runner/AlgorithmRunner";
import { Lexer } from "@algoviz/parser";
import { CppParser } from "@algoviz/parser";
import { CppInterpreter } from "@algoviz/parser";
import type { InterpretResult, DetectedInput } from "@algoviz/parser";
import type { Step } from "@algoviz/core/models/Step";
import type { Finding } from "./trace/recognize";
import type { HighlightKind } from "@algoviz/core/models/Highlight";
import { RuntimeFactory } from "@algoviz/core/runtime/factory/RuntimeFactory";
import { StatisticsCollector } from "@algoviz/core/runtime/statistics/StatisticsCollector";
import { ExecutionGuard } from "@algoviz/core/runtime/executor/ExecutionGuard";
import { OperationExecutor } from "@algoviz/core/runtime/executor/OperationExecutor";
import { StepBuilder } from "@algoviz/core/runtime/builders/StepBuilder";
import { CallStack } from "@algoviz/core/runtime/callstack/CallStack";
import { DEFAULT_MAX_STEPS } from "@algoviz/shared";
import { BUILT_IN_SOURCES } from "../store/useFileStore";

export type { DetectedInput };

export interface CompileError {
  line: number;
  col: number;
  message: string;
  severity: "error" | "warning";
}

export interface CompileResult {
  ok: boolean;
  steps?: readonly Step[];
  algorithmName?: string;
  /** what the run was recognised as; tracer only */
  findings?: Finding[];
  /** data structures the run used */
  uses?: string[];
  errors: CompileError[];
  detectedInputs?: DetectedInput[];
  outputLines?: string[];
  primaryArray?: string;
  hasArrayInput?: boolean;
}

// ── Pattern registry ──────────────────────────────────────────────────────────

interface AlgorithmPattern {
  names: string[];  // function name variants to match
  factory: () => IAlgorithm;
  cppLineMap?: { compare: number; swap: number }; // source line numbers
  scalarParams?: string[]; // extra scalar inputs the algorithm accepts (e.g. "target", "k")
}

const PATTERNS: AlgorithmPattern[] = [
  {
    names: ["bubbleSort", "bubble_sort", "BubbleSort"],
    factory: () => new BubbleSort(),
    cppLineMap: { compare: 5, swap: 7 },
  },
  {
    names: ["selectionSort", "selection_sort", "SelectionSort"],
    factory: () => new SelectionSort(),
    cppLineMap: { compare: 4, swap: 9 },
  },
  {
    names: ["insertionSort", "insertion_sort", "InsertionSort"],
    factory: () => new InsertionSort(),
    cppLineMap: { compare: 4, swap: 6 },
  },
  {
    names: ["quickSort", "quick_sort", "QuickSort"],
    factory: () => new QuickSort(),
    cppLineMap: { compare: 3, swap: 5 },
  },
  {
    names: ["mergeSort", "merge_sort", "MergeSort"],
    factory: () => new MergeSort(),
    cppLineMap: { compare: 3, swap: 8 },
  },
  {
    names: ["linearSearch", "linear_search", "LinearSearch"],
    factory: () => new LinearSearch(),
    cppLineMap: { compare: 3, swap: 3 },
    scalarParams: ["target"],
  },
  {
    names: ["twoSum", "two_sum", "TwoSum"],
    factory: () => new TwoSum(),
    cppLineMap: { compare: 8, swap: 8 },
    scalarParams: ["target"],
  },
  {
    names: ["dedup", "deduplicate", "Dedup"],
    factory: () => new Dedup(),
    cppLineMap: { compare: 4, swap: 4 },
  },
  {
    names: ["longestConsecutive", "longest_consecutive", "LongestConsecutive"],
    factory: () => new LongestConsecutive(),
    cppLineMap: { compare: 10, swap: 10 },
  },
  {
    names: ["intersection", "Intersection"],
    factory: () => new Intersection(),
    cppLineMap: { compare: 10, swap: 10 },
  },
  {
    names: ["topKFrequent", "top_k_frequent", "TopKFrequent"],
    factory: () => new TopKFrequent(),
    cppLineMap: { compare: 6, swap: 6 },
    scalarParams: ["k"],
  },
  {
    names: ["groupAnagrams", "group_anagrams", "GroupAnagrams"],
    factory: () => new GroupAnagrams(),
    cppLineMap: { compare: 6, swap: 6 },
  },
  {
    names: ["slidingWindow", "sliding_window", "SlidingWindow"],
    factory: () => new SlidingWindow(),
    cppLineMap: { compare: 6, swap: 11 },
  },
  {
    names: ["binarySearch", "binary_search", "BinarySearch"],
    factory: () => new BinarySearch(),
    cppLineMap: { compare: 7, swap: 7 },
    scalarParams: ["target"],
  },
  {
    names: ["kadane", "maxSubArray", "Kadane"],
    factory: () => new Kadane(),
    cppLineMap: { compare: 8, swap: 8 },
  },
];

// ── Helpers ───────────────────────────────────────────────────────────────────

function extractFunctionNames(source: string): string[] {
  // Matches: void/int/auto/long/short/float/double/char/bool funcName(... and funcName(...)
  // Also matches: long long, unsigned int, etc. Also matches container return types
  // (vector<T>, vector<vector<T>>, unordered_map<K,V>, pair<T,T>, ...) up to one level
  // of template nesting — enough for the built-in algorithm templates' real signatures
  // (vector<int> twoSum(...), vector<vector<int>> groupAnagrams(...), etc).
  const CONTAINER = "(?:vector|unordered_map|map|pair|unordered_set|set)\\s*<(?:[^<>;{}]|<[^<>;{}]*>)*>";
  const pattern = new RegExp(
    `(?:(?:unsigned\\s+)?(?:long\\s+long|long|short|int|void|bool|auto|float|double|char)|${CONTAINER})\\s*&?\\s*(\\w+)\\s*\\(`,
    "g",
  );
  const names: string[] = [];
  let m: RegExpExecArray | null;
  while ((m = pattern.exec(source)) !== null) {
    names.push(m[1]);
  }
  return names;
}

function validateSyntax(source: string): CompileError[] {
  const errors: CompileError[] = [];
  const lines = source.split("\n");

  // Check balanced braces
  let depth = 0;
  for (let i = 0; i < lines.length; i++) {
    for (const ch of lines[i]) {
      if (ch === "{") depth++;
      if (ch === "}") depth--;
    }
    if (depth < 0) {
      errors.push({ line: i + 1, col: 1, message: "Unexpected closing brace '}'", severity: "error" });
      depth = 0;
    }
  }
  if (depth > 0) {
    errors.push({ line: lines.length, col: 1, message: `Missing ${depth} closing brace(s) '}'`, severity: "error" });
  }

  // Empty file
  if (source.trim().length === 0) {
    errors.push({ line: 1, col: 1, message: "File is empty", severity: "error" });
  }

  // No function found
  if (extractFunctionNames(source).length === 0 && source.trim().length > 0) {
    errors.push({ line: 1, col: 1, message: "No function definition found. Expected: void funcName(int arr[], int n)", severity: "warning" });
  }

  // Comma operator: `expr1, expr2;` — not supported, each must be a separate statement
  // Match a comma that appears INSIDE a statement (not inside () or <>) and is not part of
  // a for-init, arg list, or var decl. Heuristic: comma after an expression ending with
  // identifier/number/)/] on a line not starting with `for`.
  // Skip lines that are variable declarations — `int a = 0, b = n - 1;` and
  // `vector<int> a(n), b(m);` are legal comma-separated declarators, not the
  // comma operator, and the real parser (CppParser.parseVarDeclRest) already
  // supports them correctly.
  const DECL_START = /^(?:const\s+)?(?:unsigned\s+)?(?:long\s+long|long|short|int|bool|auto|float|double|char|string|size_t|vector\s*<|unordered_map\s*<|unordered_set\s*<|map\s*<|set\s*<|pair\s*<|queue\s*<|stack\s*<|deque\s*<)\b/;
  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    const trimmed = raw.trim();
    // Skip for-init lines, comments, preprocessor, var declarations
    if (trimmed.startsWith("for") || trimmed.startsWith("//") || trimmed.startsWith("#") || DECL_START.test(trimmed)) continue;
    // Strip string literals and comments to avoid false positives
    const stripped = trimmed.replace(/\/\/.*$/, "").replace(/"[^"]*"/g, '""');
    // Look for comma operator pattern: non-comma expression, then `,` then another expression, then `;`
    // Detect: token,token; where the comma is not inside balanced parens/brackets/angles
    let depth2 = 0;
    let hasCommaOp = false;
    for (let ci = 0; ci < stripped.length; ci++) {
      const ch = stripped[ci];
      if (ch === '(' || ch === '[' || ch === '<') depth2++;
      else if (ch === ')' || ch === ']' || ch === '>') depth2 = Math.max(0, depth2 - 1);
      else if (ch === ',' && depth2 === 0) { hasCommaOp = true; break; }
    }
    if (hasCommaOp && stripped.endsWith(";")) {
      errors.push({
        line: i + 1, col: raw.indexOf(',') + 1,
        message: "Comma operator is not supported. Split into separate statements (e.g. 'a += x; b = max(b, a);').",
        severity: "error",
      });
    }
  }

  return errors;
}

// ── Main service ──────────────────────────────────────────────────────────────

export class CppCompilerService {
  compile(
    source: string,
    input: Entry<number>[],
    inputOverrides?: Record<string, number[]>,
    matrixOverrides?: Record<string, number[][]>,
    stringOverrides?: Record<string, string>,
  ): CompileResult {
    // 1. Syntax validation
    const syntaxErrors = validateSyntax(source);
    const fatalErrors = syntaxErrors.filter((e) => e.severity === "error");
    if (fatalErrors.length > 0) {
      return { ok: false, errors: syntaxErrors };
    }

    // 2. Identify algorithm by function name
    const functionNames = extractFunctionNames(source);
    let matched: AlgorithmPattern | undefined;

    for (const fn of functionNames) {
      matched = PATTERNS.find((p) => p.names.includes(fn));
      if (matched) break;
    }

    // The hand-written versions animate their own logic, not the source, so they
    // only stand in for an untouched built-in. Anything edited or custom runs as written.
    if (!matched || !BUILT_IN_SOURCES.has(source)) {
      const result = this.interpretGeneral(source, input, syntaxErrors, inputOverrides, matrixOverrides, stringOverrides);
      // Keep the inspector's description for an edited built-in
      return matched && result.ok ? { ...result, algorithmName: matched.factory().descriptor.name } : result;
    }

    // 3. Run pipeline
    try {
      const algorithm = matched.factory();
      const runner = new AlgorithmRunner();
      const scalarNames = matched.scalarParams ?? [];
      const params: Record<string, number> = {};
      for (const name of scalarNames) {
        const overrideVal = inputOverrides?.[name]?.[0];
        if (overrideVal !== undefined) params[name] = overrideVal;
      }
      const steps = runner.run(algorithm, input, scalarNames.length > 0 ? params : undefined);

      // Expose scalar params (target, k, ...) as editable detected inputs. When
      // not overridden yet, read back the algorithm's self-derived default from
      // the step variables it set via ctx.setVar, so the field starts pre-filled
      // with the value actually used instead of blank.
      const detectedInputs: DetectedInput[] = scalarNames.map((name) => {
        const used = params[name] ?? (steps.find((s) => typeof s.variables?.[name] === "number")?.variables?.[name] as number | undefined);
        return { name, kind: "scalar", values: used !== undefined ? [used] : [] };
      });

      return {
        ok: true,
        steps,
        algorithmName: algorithm.descriptor.name,
        errors: syntaxErrors, // include any warnings
        detectedInputs: detectedInputs.length > 0 ? detectedInputs : undefined,
        hasArrayInput: true, // all built-in pattern algorithms operate on the input array
      };
    } catch (err) {
      return {
        ok: false,
        errors: [
          ...syntaxErrors,
          {
            line: 1,
            col: 1,
            message: `Runtime error: ${err instanceof Error ? err.message : String(err)}`,
            severity: "error",
          },
        ],
      };
    }
  }

  // ── General-purpose C++ interpreter fallback ──────────────────────────────────

  private interpretGeneral(
    source: string,
    input: Entry<number>[],
    syntaxWarnings: CompileError[],
    inputOverrides?: Record<string, number[]>,
    matrixOverrides?: Record<string, number[][]>,
    stringOverrides?: Record<string, string>,
  ): CompileResult {
    try {
      const tokens  = new Lexer(source).tokenize();
      const program = new CppParser(tokens).parse();

      if (program.functions.length === 0) {
        return {
          ok: false,
          errors: [...syntaxWarnings, { line: 1, col: 1, message: "No function definitions found.", severity: "error" as const }],
        };
      }

      const interp = new CppInterpreter();

      // Primary array is always the main array field; scalars and secondary arrays
      // reach the interpreter by name via inputOverrides (bound to their params there).
      // No guessing which override "is" the array from its length.
      const inputValues = input.map((e) => e.value);
      const entryIds    = input.map((e) => e.id);

      const result = interp.interpret(program, inputValues, entryIds, inputOverrides, matrixOverrides, source, stringOverrides);

      if (!result.ok || result.ops.length === 0) {
        return {
          ok: false,
          detectedInputs: result.detectedInputs,
          hasArrayInput: result.hasArrayInput,
          errors: [...syntaxWarnings, {
            line: 1, col: 1,
            message: result.error ?? "Code ran but produced no visualization steps. Make sure it operates on an array.",
            severity: "warning" as const,
          }],
        };
      }

      // Build effective input entries from the pre-execution snapshot stored in initialArray.
      // This ensures in-place algorithms (sort, etc.) start the collection from the original
      // input, not the post-execution (e.g. sorted) heap state.
      const effectiveInput: Entry<number>[] = result.initialArray.length > 0
        ? result.initialArray.map(({ id, value }) => ({ id, value }))
        : input;

      // Convert InterpretedOp[] → Step[] using core infrastructure
      const steps = this.opsToSteps(result, effectiveInput, source);
      const fnName = result.fnName || "Custom";
      return { ok: true, steps, algorithmName: fnName, errors: syntaxWarnings, detectedInputs: result.detectedInputs, outputLines: result.outputLines, primaryArray: result.primaryArray, hasArrayInput: result.hasArrayInput };

    } catch (err) {
      return {
        ok: false,
        errors: [
          ...syntaxWarnings,
          { line: 1, col: 1, message: `Interpreter error: ${err instanceof Error ? err.message : String(err)}`, severity: "error" as const },
        ],
      };
    }
  }

  private opsToSteps(result: InterpretResult, input: Entry<number>[], source = ""): readonly Step[] {
    // Pre-build a line-resolver: if op.line lands on a } or blank line, walk back to
    // the nearest non-brace, non-empty, non-comment line so the editor highlights the
    // controlling statement (for/while/if header) rather than a closing brace.
    const sourceLines = source.split("\n");
    const resolveOpLine = (opLine: number): number => {
      let l = opLine;
      while (l > 1) {
        const content = (sourceLines[l - 1] ?? "").trim();
        if (content.length > 0
            && content !== "}"
            && content !== "{"
            && !content.startsWith("//")
            && !content.startsWith("/*")) {
          return l;
        }
        l--;
      }
      return opLine;
    };
    const collection = new RuntimeFactory().create("array", input);
    const stats      = new StatisticsCollector();
    const guard      = new ExecutionGuard({ maxSteps: DEFAULT_MAX_STEPS });
    const executor   = new OperationExecutor(collection, stats, guard);
    const builder    = new StepBuilder();
    const callStack  = new CallStack();

    // Position ↔ Entry ID maps (mirrors heap swaps)
    const idByPos = new Map<number, string>(input.map((e, i) => [i, e.id]));

    const steps: Step[] = [];

    // Variable names commonly used as loop index cursors
    const INDEX_VAR_NAMES = new Set([
      "i","j","k","l","r","m","p","q",
      "lo","hi","mid","low","high",
      "left","right","start","end","ptr","idx","pos",
      "cur","prev","next","head","tail",
    ]);

    for (const op of result.ops) {
      const frame = callStack.current();

      if (op.kind === "call") {
        const fname = op.message.replace("call ", "").replace("()", "");
        callStack.push(fname);
      }

      const highlight: Array<{ targetId: string; kind: HighlightKind }> = [];
      const pointers:  Array<{ label: string; targetId: string }>       = [];

      // Matrix row write/compare: arrayId matches "<matrixName>_row<rowIdx>"
      // Handle these first and skip the generic idByPos loop for this op.
      const matrixRowMatch = op.arrayId?.match(/^(.+)_row(\d+)$/);
      if (matrixRowMatch) {
        const matName  = matrixRowMatch[1];
        const rowIdx   = parseInt(matrixRowMatch[2], 10);
        const hkind: HighlightKind = op.kind === "compare" ? "compare" : "active";
        for (const colIdx of op.indices) {
          highlight.push({ targetId: `${matName}_${rowIdx}_${colIdx}`, kind: hkind });
        }
      } else {
        for (const idx of op.indices) {
          const entryId = idByPos.get(idx);
          if (!entryId) continue;
          const hkind: HighlightKind =
            op.kind === "compare" ? "compare" :
            op.kind === "swap"    ? "swap"    : "active";
          highlight.push({ targetId: entryId, kind: hkind });
          pointers.push({ label: `[${idx}]`, targetId: entryId });
        }

        // Add variable-based index pointers for loop cursors (i, j, left, right, …)
        const arrayLen = idByPos.size;
        for (const [varName, varVal] of Object.entries(op.variables ?? {})) {
          if (!INDEX_VAR_NAMES.has(varName)) continue;
          if (typeof varVal !== "number" || !Number.isInteger(varVal)) continue;
          if (varVal < 0 || varVal >= arrayLen) continue;
          const entryId = idByPos.get(varVal);
          if (!entryId) continue;
          pointers.push({ label: varName, targetId: entryId });
        }
      }

      // Sync collection state
      if (op.kind === "compare" && op.indices.length >= 2) {
        const aId = idByPos.get(op.indices[0]);
        const bId = idByPos.get(op.indices[1]);
        if (aId && bId) executor.execute({ type: "Compare", aId, bId });

      } else if (op.kind === "swap" && op.indices.length >= 2) {
        const [pa, pb] = op.indices;
        const aId = idByPos.get(pa);
        const bId = idByPos.get(pb);
        if (aId && bId) {
          executor.execute({ type: "Swap", aId, bId });
          idByPos.set(pa, bId);
          idByPos.set(pb, aId);
        }

      } else if (op.kind === "write" && result.hasArrayInput && op.arrayId === result.primaryArray) {
        // indices[0] is the slot written; values[0] is what it holds afterwards
        const id = idByPos.get(op.indices[0]);
        if (id && op.values.length > 0) executor.execute({ type: "Set", id, value: op.values[0] });
      }

      const a0 = highlight[0]?.targetId ?? "n0";
      const a1 = highlight[1]?.targetId ?? a0;

      const step = builder.build({
        action:    op.kind === "swap"
                     ? { type: "Swap",    a: a0, b: a1 }
                     : { type: "Compare", a: a0, b: a1 },
        collection,
        stats,
        lineRef:   { line: resolveOpLine(op.line), frameId: frame?.frameId },
        pointers,
        highlight,
        message:   op.message,
        variables: op.variables,
        callStack: op.callStack,
        viz:       op.viz,
      });
      // Store the array name in step metadata for UI display
      step.arrayName = result.primaryArray;
      step.allArrays = result.allArrays;
      steps.push(step);
    }

    return steps;
  }
}
