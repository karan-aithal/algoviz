// Generates a main() for code that has none, and reports which inputs it used.
import type { DetectedInput, TraceInputs } from "../src/services/trace/types";

export interface ParamType {
  k: "bool" | "int" | "char" | "float" | "ptr" | "vector" | "string" | "other";
  cpp?: string;
  of?: ParamType;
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

export function buildHarness(entry: Signature, inputs: TraceInputs, source = ""): Harness | { error: string } {
  const array = numbers(inputs.array);
  // `// @viz sorted`: the code expects a sorted array (binary search)
  if (/^\s*\/\/\s*@viz\s+sorted\b/m.test(source)) array.sort((a, b) => a - b);
  const primary = entry.params.find((p) => isArray(p.type));
  const scalars = entry.params.filter((p) => isScalar(p.type));
  const isRange = scalars.some((p) => LOW.test(p.name)) && scalars.some((p) => HIGH.test(p.name));
  // `T arr[], int x`: a lone scalar beside a C array is its size
  const loneSize = primary?.type.k === "ptr" && scalars.length === 1 && !/^(target|key|k|x)$/.test(scalars[0].name);

  const fromArray = (name: string): number | undefined => {
    if (!primary) return undefined;
    if (SIZE.test(name) || loneSize) return array.length;
    if (isRange && LOW.test(name)) return 0;
    if (isRange && HIGH.test(name)) return array.length - 1;
    return undefined;
  };
  const fallback = (name: string): number => {
    if (!primary) return 5;
    if (name === "target" || name === "key" || name === "x") {
      return /sum|pair/i.test(entry.name)
        ? (array[0] ?? 0) + (array[1] ?? 0)
        : (array[array.length >> 1] ?? 0);
    }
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
    } else if (isMatrix(type)) {
      const given = inputs.matrices?.[name];
      const rows = given?.length ? given.map(numbers) : [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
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
