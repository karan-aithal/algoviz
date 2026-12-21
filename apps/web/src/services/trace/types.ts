// Wire format between the local tracer (apps/web/tracer) and the browser.

export interface DetectedInput {
  name: string;
  kind: "array" | "scalar" | "matrix" | "string";
  values: number[];
  rows?: number[][];
  text?: string;
}

export interface TraceInputs {
  array: number[];
  values?: Record<string, number[]>;
  matrices?: Record<string, number[][]>;
  strings?: Record<string, string>;
}

/** A serialized C++ value. Objects with a `$` key are tagged:
 *  `{$ref, $off}` pointer into a known array, `{$ptr}` other pointer,
 *  `{$map: [[k, v]]}`, `{$set: [...]}`. Other objects are struct fields. */
export type TraceValue =
  | number
  | boolean
  | string
  | null
  | TraceValue[]
  | { [key: string]: TraceValue };

export interface TraceFrame {
  fn: string;
  line: number;
  args: string[];
  vars: Record<string, TraceValue>;
}

/** State *before* `line` executes. `stack` is outermost first, user code only. */
export interface TraceRecord {
  line: number;
  stack: TraceFrame[];
  globals: Record<string, TraceValue>;
  mem: Record<string, TraceValue>;
  returns: [string, TraceValue][];
}

export interface TraceError {
  line: number;
  col: number;
  message: string;
  severity: "error" | "warning";
}

export interface TraceResult {
  ok: true;
  records: TraceRecord[];
  /** "done", "step limit", "time limit", "signal SIGABRT at line 4", ... */
  status: string;
  entry: string;
  primaryArray: string | null;
  detectedInputs: DetectedInput[];
  output: string[];
  /** Return values produced after the last record */
  returns: [string, TraceValue][];
  warnings: TraceError[];
}

export interface TraceFailure {
  ok: false;
  errors: TraceError[];
  detectedInputs?: DetectedInput[];
  primaryArray?: string | null;
}

export type TraceResponse = TraceResult | TraceFailure;
