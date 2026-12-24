// Generates a main() for code that has none, and reports which inputs it used.
import { EDGE_LIST, graphNames, type DetectedInput, type TraceInputs } from "../src/services/trace/types";

/** Default graph parameters: five nodes, and the same shape as a 0/1 matrix. */
const GRAPH_LIST = [[1, 2], [0, 3], [0, 3], [1, 2, 4], [3]];
const GRAPH_MATRIX = GRAPH_LIST.map((row) => GRAPH_LIST.map((_, j) => (row.includes(j) ? 1 : 0)));

export interface ParamType {
  k: "bool" | "int" | "char" | "float" | "ptr" | "vector" | "string" | "node" | "other";
  cpp?: string;
  of?: ParamType;
  /** `node` only: a pointer to a list or tree node */
  tree?: boolean;
  links?: string[];
  data?: { name: string; type: ParamType } | null;
}

export interface Signature {
  name: string;
  line: number;
  member: boolean;
  params: { name: string; type: ParamType }[];
}

export interface Harness {
  code: string;
  /** Harness-owned globals the tracer should expose (arrays and vectors) */
  arrays: string[];
  primaryArray: string | null;
  detectedInputs: DetectedInput[];
}

/** `// @viz entry name`, else the last defined function: C++ needs helpers
 *  declared before use, so the entry point comes last. */
export function pickEntry(sigs: readonly Signature[], source: string): Signature | undefined {
  const wanted = source.match(/^\s*\/\/\s*@viz\s+entry\s+(\w+)/m)?.[1];
  if (wanted) return sigs.find((s) => s.name === wanted || s.name.endsWith(`::${wanted}`));
  return [...sigs].sort((a, b) => b.line - a.line)[0];
}

const SCALAR = new Set(["bool", "int", "char", "float"]);
const isScalar = (t?: ParamType) => !!t && SCALAR.has(t.k);
const isArray = (t: ParamType) => (t.k === "ptr" || t.k === "vector") && isScalar(t.of);
const isMatrix = (t: ParamType) => t.k === "vector" && t.of?.k === "vector" && isScalar(t.of.of);

const NODE_COUNT = /^(n|V|numNodes)$/;
const SIZE = /^(n|size|len|length|numsSize|arrSize)$/;
const LOW = /^(lo|low|l|left|start)$/;
const HIGH = /^(hi|high|r|right|end)$/;

function spell(t: ParamType): string {
  if (t.k === "string") return "string";
  if (t.k === "vector") return `vector<${spell(t.of!)}>`;
  return t.cpp!;
}

function literal(t: ParamType, value: number): string {
  if (t.k === "bool") return value ? "true" : "false";
  if (t.k === "float") return String(value);
  const n = Math.trunc(value);
  return t.k === "char" ? `(${t.cpp})${n}` : String(n);
}

function stringLiteral(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let out = "";
  for (const b of bytes) {
    out += b >= 32 && b < 127 && b !== 34 && b !== 92
      ? String.fromCharCode(b)
      : `\\${b.toString(8).padStart(3, "0")}`;
  }
  return `"${out}"`;
}

const numbers = (v: unknown): number[] => (Array.isArray(v) ? v.filter((n) => Number.isFinite(n)) : []);

/** A node can be built if it has a value and either `next` or `left` and `right`. */
function buildable(t: ParamType): boolean {
  const has = (name: string) => !!t.links?.includes(name);
  return !!t.data && (t.tree ? has("left") && has("right") : has("next"));
}

/** `new T` holding `v` with its links null, however T declares its constructors. */
function nodeMaker(id: string, t: ParamType): string {
  const nulls = (t.links ?? [])
    .filter((l) => ["next", "prev", "left", "right", "parent"].includes(l))
    .map((l) => `  n->${l} = nullptr;\n`)
    .join("");
  return `template <class T> T* ${id}_node(${t.data!.type.cpp} v) {
  T* n;
  if constexpr (requires { new T(); }) { n = new T(); n->${t.data!.name} = v; }
  else n = new T(v);
${nulls}  return n;
}`;
}

/** A global holding a list in the given order, or a tree in level order (null = no child). */
function nodeBuilder(id: string, t: ParamType, values: (number | null)[]): string {
  const type = t.cpp!;
  const has = (name: string) => !!t.links?.includes(name);
  const nodes = values
    .map((v) => (v === null ? "nullptr" : `${id}_node<${type}>(${literal(t.data!.type, v)})`))
    .join(", ");
  const parent = has("parent")
    ? "    if (n[p]->left) n[p]->left->parent = n[p];\n    if (n[p]->right) n[p]->right->parent = n[p];\n"
    : "";
  const link = t.tree
    ? `  for (size_t p = 0, c = 1; p < n.size() && c < n.size(); p++) {
    if (!n[p]) continue;
    n[p]->left = n[c++];
    if (c < n.size()) n[p]->right = n[c++];
${parent}  }`
    : `  for (size_t i = 1; i < n.size(); i++) {
    n[i - 1]->next = n[i];${has("prev") ? "\n    n[i]->prev = n[i - 1];" : ""}
  }`;
  return `${nodeMaker(id, t)}
${type}* ${id} = [] {
  vector<${type}*> n = {${nodes}};
${link}
  return n.empty() ? nullptr : n[0];
}();`;
}

/** "5, 3, null, 8" or "[5,3,null,8]"; null when something else is in there. */
function levelOrder(text: string): (number | null)[] | null {
  const tokens = text.split(/[\s,[\]]+/).filter(Boolean);
  const values = tokens.map((t) => (/^(null|#)$/i.test(t) ? null : Number(t)));
  return values.every((v) => v === null || Number.isFinite(v)) ? values : null;
}

export function buildHarness(entry: Signature, inputs: TraceInputs, source = ""): Harness | { error: string } {
  const array = numbers(inputs.array);
  // `// @viz sorted`: the code expects a sorted array (binary search)
  if (/^\s*\/\/\s*@viz\s+sorted\b/m.test(source)) array.sort((a, b) => a - b);
  const primary = entry.params.find((p) => isArray(p.type));
  const scalars = entry.params.filter((p) => isScalar(p.type));
  const isRange = scalars.some((p) => LOW.test(p.name)) && scalars.some((p) => HIGH.test(p.name));
  // `T arr[], int x`: a lone scalar beside a C array is its size
  const loneSize = primary?.type.k === "ptr" && scalars.length === 1 && !/^(target|key|k|x)$/.test(scalars[0].name);

  const isGraph = graphNames(source);
  const rowsOf = (name: string): number[][] => {
    const given = inputs.matrices?.[name];
    if (given?.length) return given.map(numbers);
    if (isGraph(name)) return /matrix/i.test(name) ? GRAPH_MATRIX : GRAPH_LIST;
    return [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  };
  const graph = entry.params.find((p) => isMatrix(p.type) && isGraph(p.name));
  const graphSize = graph ? rowsOf(graph.name).length : 0;

  const fromArray = (name: string): number | undefined => {
    // rows of an edge list are edges, so there the node count stays editable
    if (graph && !EDGE_LIST.test(graph.name) && NODE_COUNT.test(name)) return graphSize;
    if (!primary) return undefined;
    if (SIZE.test(name) || loneSize) return array.length;
    if (isRange && LOW.test(name)) return 0;
    if (isRange && HIGH.test(name)) return array.length - 1;
    return undefined;
  };
  const hasNodes = entry.params.some((p) => p.type.k === "node");
  const fallback = (name: string): number => {
    if (graphSize && NODE_COUNT.test(name)) return graphSize;
    // on a graph a lone number is a node: start at the first, aim for the last
    if (graphSize && !primary) return /^(target|dest|destination|end)$/.test(name) ? graphSize - 1 : 0;
    if (!primary && !hasNodes) return 5;
    if (name === "target" || name === "key" || name === "x" || name === "val") {
      return /sum|pair/i.test(entry.name)
        ? (array[0] ?? 0) + (array[1] ?? 0)
        : (array[array.length >> 1] ?? 0);
    }
    // list positions (n-th from the end, reverse between left and right) count from 1
    if (!primary) return Math.min(name === "right" ? 4 : 2, array.length);
    return name === "k" ? Math.min(2, array.length) : 0;
  };

  const decls: string[] = [];
  const args: string[] = [];
  const arrays: string[] = [];
  const detectedInputs: DetectedInput[] = [];

  for (const p of entry.params) {
    const { name, type } = p;
    const id = p === primary ? "av_arr" : `av_${name}`;
    const override = numbers(inputs.values?.[name]);

    if (isArray(type)) {
      const values = p === primary ? array : override;
      const elem = type.of!;
      const list = values.map((v) => literal(elem, v)).join(", ");
      decls.push(
        type.k === "ptr"
          ? `${spell(elem)} ${id}[${values.length ? "" : "1"}] = {${list}};`
          : `vector<${spell(elem)}> ${id} = {${list}};`,
      );
      arrays.push(id);
      if (p !== primary) detectedInputs.push({ name, kind: "array", values });
    } else if (type.k === "node" && buildable(type)) {
      // each list or tree has its own field, filled from the array until edited
      if (type.tree) {
        const text = String(inputs.strings?.[name] ?? array.join(", "));
        const values = levelOrder(text);
        if (!values) return { error: `Tree '${name}' takes numbers and null in level order, like 5, 3, 8, null, 4.` };
        decls.push(nodeBuilder(id, type, values));
        detectedInputs.push({ name, kind: "string", values: [], text });
      } else {
        const values = override.length ? override : array;
        decls.push(nodeBuilder(id, type, values));
        detectedInputs.push({ name, kind: "array", values });
      }
      arrays.push(id); // traced too, so the whole structure stays on screen
    } else if (isMatrix(type)) {
      const rows = rowsOf(name);
      const elem = type.of!.of!;
      decls.push(`${spell(type)} ${id} = {${rows.map((r) => `{${r.map((v) => literal(elem, v)).join(", ")}}`).join(", ")}};`);
      detectedInputs.push({ name, kind: "matrix", values: [], rows });
    } else if (isScalar(type)) {
      const derived = fromArray(name);
      const value = override[0] ?? derived ?? fallback(name);
      decls.push(`${spell(type)} ${id} = ${literal(type, value)};`);
      // derived inputs are not offered: a pre-filled field would go stale
      if (derived === undefined) detectedInputs.push({ name, kind: "scalar", values: [value] });
    } else if (type.k === "string") {
      const text = String(inputs.strings?.[name] ?? "");
      decls.push(`string ${id} = ${stringLiteral(text)};`);
      detectedInputs.push({ name, kind: "string", values: [], text });
    } else if (type.k === "vector" && type.of?.k === "string") {
      // one string per line; a trailing line break does not add an empty one
      const text = String(inputs.strings?.[name] ?? "");
      const items = text ? text.replace(/\n$/, "").split("\n") : [];
      decls.push(`vector<string> ${id} = {${items.map((s) => `string(${stringLiteral(s)})`).join(", ")}};`);
      detectedInputs.push({ name, kind: "string", values: [], text, multiline: true });
    } else {
      return { error: `Parameter '${name}' of type ${type.cpp ?? type.k} is not supported yet. Add a main() that calls ${entry.name}.` };
    }
    args.push(id);
  }

  const cut = entry.name.lastIndexOf("::");
  const call = entry.member
    ? `${entry.name.slice(0, cut)} av_obj{};\n  av_obj.${entry.name.slice(cut + 2)}(${args.join(", ")});`
    : `${entry.name}(${args.join(", ")});`;

  return {
    code: `#include "solution.cpp"\n\n${decls.join("\n")}\n\nint main() {\n  ${call}\n}\n`,
    arrays,
    primaryArray: primary?.name ?? null,
    detectedInputs,
  };
}
