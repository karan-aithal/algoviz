// Wire format between the local tracer (apps/web/tracer) and the browser.

export interface DetectedInput {
  name: string;
  kind: "array" | "scalar" | "matrix" | "string";
  values: number[];
  rows?: number[][];
  text?: string;
  /** `string` only: a vector of strings, one per line */
  multiline?: boolean;
}

export interface TraceInputs {
  array: number[];
  values?: Record<string, number[]>;
  matrices?: Record<string, number[][]>;
  strings?: Record<string, string>;
}

/** A serialized C++ value. Objects with a `$` key are tagged:
 *  `{$ref, $off}` pointer into a known array, `{$node, $label}` pointer to a
 *  list or tree node (`$node` null for nullptr), `{$ptr, $to}` other pointer
 *  (`$to` for structs, smart pointers and iterators: the object, null,
 *  "deleted" or "end"),
 *  `{$map: [[k, v]]}`, `{$set: [...]}`, `{$as, $items}` stack, queue, deque,
 *  heap or list. Other objects are struct fields. */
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

/** Pointer fields that lead backwards: they never decide order or layout. */
export const BACK_LINKS: ReadonlySet<string> = new Set(["prev", "previous", "parent", "back"]);

/** Names under which rows of `[from, to]` or `[from, to, weight]` are read. */
export const EDGE_LIST = /^(edges|flights|roads|connections|prerequisites)$/;

/** Which variables are drawn as graphs: those named like one, and those named
 *  by `// @viz graph x`. */
export function graphNames(source: string): (name: string) => boolean {
  const annotated = new Set([...source.matchAll(/^\s*\/\/\s*@viz\s+graph\s+(\w+)/gm)].map((m) => m[1]));
  return (name) => annotated.has(name) || EDGE_LIST.test(name) || /^(graph|adj(_?list|_?matrix|List|Matrix)?|\w+(Graph|_graph))$/.test(name);
}

/** A struct that points to its own kind. */
export interface TraceNode {
  label: string;
  tree: boolean;
  /** variables that are this node, not pointers to it */
  names?: string[];
  /** [field name, id of the node it points to], nullptr links left out;
   *  `next[c]` for a link kept in a map or an array of letters */
  links: [string, string][];
}

/** State *before* `line` executes. `stack` is outermost first, user code only. */
export interface TraceRecord {
  line: number;
  stack: TraceFrame[];
  globals: Record<string, TraceValue>;
  mem: Record<string, TraceValue>;
  returns: [string, TraceValue][];
  heap?: Record<string, TraceNode>;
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

/** A local model's name for what the rules did not recognise. */
export interface Guess {
  name: string;
  /** what the program does, step by step */
  reason: string;
  /** the line that shows it best */
  line?: number;
  /** a second technique the program needs */
  also?: string;
}
