import type { Entry } from "@algoviz/core/models/Entry";
import type { IAlgorithm } from "@algoviz/algorithms/IAlgorithm";
import { BubbleSort } from "@algoviz/algorithms/array/bubble-sort/BubbleSort";
import { SelectionSort } from "@algoviz/algorithms/array/selection-sort/SelectionSortAlgorithm";
import { InsertionSort } from "@algoviz/algorithms/array/insertion-sort/InsertionSortAlgorithm";
import { QuickSort } from "@algoviz/algorithms/array/quick-sort/QuickSortAlgorithm";
import { MergeSort } from "@algoviz/algorithms/array/merge-sort/MergeSortAlgorithm";
import { LinearSearch } from "@algoviz/algorithms/array/linear-search/LinearSearchAlgorithm";
import { AlgorithmRunner } from "@algoviz/algorithms/runner/AlgorithmRunner";
import type { Step } from "@algoviz/core/models/Step";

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
  errors: CompileError[];
}

// ── Pattern registry ──────────────────────────────────────────────────────────

interface AlgorithmPattern {
  names: string[];  // function name variants to match
  factory: () => IAlgorithm;
  cppLineMap?: { compare: number; swap: number }; // source line numbers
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
  },
];

// ── Helpers ───────────────────────────────────────────────────────────────────

function extractFunctionNames(source: string): string[] {
  // Matches: void/int/auto funcName(... and funcName(...)
  const pattern = /(?:void|int|bool|auto)\s+(\w+)\s*\(/g;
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

  return errors;
}

// ── Main service ──────────────────────────────────────────────────────────────

export class CppCompilerService {
  compile(source: string, input: Entry<number>[]): CompileResult {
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

    if (!matched) {
      const warnings = syntaxErrors; // keep any warnings
      return {
        ok: false,
        errors: [
          ...warnings,
          {
            line: 1,
            col: 1,
            message: `Unrecognized algorithm. Detected functions: [${functionNames.join(", ") || "none"}]. Supported: bubbleSort, selectionSort, insertionSort, quickSort, mergeSort, linearSearch`,
            severity: "error",
          },
        ],
      };
    }

    // 3. Run pipeline
    try {
      const algorithm = matched.factory();
      const runner = new AlgorithmRunner();
      const steps = runner.run(algorithm, input);

      return {
        ok: true,
        steps,
        algorithmName: algorithm.descriptor.name,
        errors: syntaxErrors, // include any warnings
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
}
