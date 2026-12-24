import type { Entry } from "@algoviz/core/models/Entry";
import type { CompileResult } from "../CppCompilerService";
import { project } from "./project";
import type { TraceError, TraceInputs, TraceResponse, TraceResult } from "./types";

/** Runs the code on the local tracer. Returns null when there is no tracer
 *  (deployed build, not Linux, tools missing) so the caller can fall back. */
export async function visualize(
  source: string,
  input: Entry<number>[],
  values?: Record<string, number[]>,
  matrices?: Record<string, number[][]>,
  strings?: Record<string, string>,
): Promise<CompileResult | null> {
  const inputs: TraceInputs = { array: input.map((e) => e.value), values, matrices, strings };
  let response: TraceResponse;
  try {
    const res = await fetch("/api/trace", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ source, inputs }),
    });
    if (!res.ok || !res.headers.get("content-type")?.includes("application/json")) return null;
    response = await res.json();
  } catch {
    return null;
  }
  return toCompileResult(source, response, input);
}

export function toCompileResult(source: string, response: TraceResponse, input: Entry<number>[]): CompileResult {
  if (!response.ok) {
    return {
      ok: false,
      errors: response.errors,
      detectedInputs: response.detectedInputs,
      hasArrayInput: response.primaryArray === undefined ? undefined : response.primaryArray !== null,
    };
  }
  const empty = emptyInput(source, response);
  const base = {
    detectedInputs: response.detectedInputs,
    hasArrayInput: response.primaryArray !== null,
    // the panel shows the last line: say why it stopped, not the raw assertion
    outputLines: response.status === "done" ? response.output : [...response.output, ...empty.map((e) => e.message)],
  };
  const notes = [...empty, ...response.warnings];
  if (!response.records.length) {
    return { ...base, ok: false, errors: [...notes, stopped(response)] };
  }

  const { steps, primaryArray, findings, uses } = project(source, response, input);
  const name = response.entry.split("::").at(-1)!;
  return {
    ...base,
    ok: true,
    steps,
    findings,
    uses,
    primaryArray: primaryArray ?? undefined,
    // matches the inspector's descriptor keys (BubbleSort, TwoSum, ...)
    algorithmName: name.charAt(0).toUpperCase() + name.slice(1),
    errors: response.status === "done" ? notes : [...notes, stopped(response)],
  };
}

/** The program reads input but was given none: usually why it stopped. */
function emptyInput(source: string, response: TraceResult): TraceError[] {
  const stdin = response.detectedInputs.find((d) => d.name === "stdin");
  if (!stdin || stdin.text?.trim()) return [];
  const line = source.split("\n").findIndex((l) => /\bcin\s*>>|\b(scanf|getline|getchar)\b/.test(l)) + 1;
  return [{
    line: line || 1,
    col: 1,
    message: "Input box is empty. This program reads input: type it in the stdin box under the editor, then run again.",
    severity: response.status === "done" ? "warning" : "error",
  }];
}

function stopped(response: TraceResult): TraceError {
  const line = Number(response.status.match(/at line (\d+)/)?.[1]) || (response.records.at(-1)?.line ?? 1);
  return { line, col: 1, message: `Program stopped: ${response.status}`, severity: "error" };
}
