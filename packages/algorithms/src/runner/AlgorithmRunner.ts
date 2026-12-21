import type { Entry } from "@algoviz/core/models/Entry";
import type { Step, CallStackFrame } from "@algoviz/core/models/Step";
import { RuntimeFactory } from "@algoviz/core/runtime/factory/RuntimeFactory";
import { StatisticsCollector } from "@algoviz/core/runtime/statistics/StatisticsCollector";
import { ExecutionGuard } from "@algoviz/core/runtime/executor/ExecutionGuard";
import { OperationExecutor } from "@algoviz/core/runtime/executor/OperationExecutor";
import { StepBuilder } from "@algoviz/core/runtime/builders/StepBuilder";
import { CallStack } from "@algoviz/core/runtime/callstack/CallStack";
import type { Highlight } from "@algoviz/core/models/Highlight";
import type { Pointer } from "@algoviz/core/models/Pointer";
import type { IAlgorithm, AlgorithmRunContext } from "../IAlgorithm";
import { DEFAULT_MAX_STEPS } from "@algoviz/shared";

import type { RuntimeOperation } from "@algoviz/core/runtime/operations/RuntimeOperation";
import type { StepAction } from "@algoviz/core/models/actions/StepAction";
import type { VizHints, WidgetHint } from "@algoviz/core/models/VizHints";

function num(v: unknown): number | undefined {
  return typeof v === "number" ? v : undefined;
}

function buildViz(
  algoName: string,
  vars: Record<string, unknown>,
  pointerLabels: readonly string[],
): VizHints | undefined {
  const roleMap: Record<string, "left" | "right" | "i" | "j" | "k" | "slow" | "fast" | "mid"> = {
    left: "left", right: "right", mid: "mid", i: "i", j: "j", k: "k", slow: "slow", fast: "fast",
  };
  const pointerRoles: Record<string, typeof roleMap[string]> = {};
  for (const label of pointerLabels) if (roleMap[label]) pointerRoles[label] = roleMap[label];
  const captionKind = (vars.__captionKind as VizHints["captionKind"]) ?? undefined;
  const has = (k: string) => vars[k] !== undefined;

  switch (algoName) {
    case "TwoSum": {
      const widgets: WidgetHint[] = [{ target: "array", kind: "set" }];
      return {
        version: 1,
        headerText: has("target") ? `nums · target = ${vars.target}` : undefined,
        captionKind,
        widgets,
        aggregates: has("__pair__") ? { pair: vars.__pair__ as string } : undefined,
        pointerRoles,
      };
    }
    case "Dedup": {
      return { version: 1, captionKind, widgets: [{ target: "array", kind: "set" }], pointerRoles };
    }
    case "LongestConsecutive": {
      return {
        version: 1,
        captionKind,
        widgets: [{ target: "array", kind: "set" }],
        aggregates: has("longest") ? { longest: vars.longest as number } : undefined,
        pointerRoles,
      };
    }
    case "Intersection": {
      return {
        version: 1,
        captionKind,
        widgets: [{ target: "array", kind: "set" }],
        aggregates: has("intersectionCount") ? { intersection: vars.intersectionCount as number } : undefined,
        pointerRoles,
      };
    }
    case "TopKFrequent": {
      return {
        version: 1,
        captionKind,
        widgets: [{ target: "array", kind: "freqmap" }],
        aggregates: has("__topK__") ? { "top k": vars.__topK__ as string } : undefined,
        pointerRoles,
      };
    }
    case "GroupAnagrams": {
      return {
        version: 1,
        captionKind,
        widgets: [{ target: "array", kind: "freqmap" }],
        aggregates: has("groups") ? { groups: vars.groups as number } : undefined,
        pointerRoles,
      };
    }
    case "SlidingWindow": {
      const left = num(vars.left);
      const right = num(vars.right);
      return {
        version: 1,
        captionKind,
        regions: left !== undefined && right !== undefined
          ? [{ kind: "window", target: "array", fromIndex: left, toIndex: right, dimOutside: true }]
          : undefined,
        aggregates: has("maxLen") ? { "max len": vars.maxLen as number } : undefined,
        pointerRoles,
      };
    }
    case "BinarySearch": {
      const left = num(vars.left);
      const right = num(vars.right);
      return {
        version: 1,
        headerText: has("target") ? `target = ${vars.target}` : undefined,
        captionKind,
        regions: left !== undefined && right !== undefined && left <= right
          ? [{ kind: "window", target: "array", fromIndex: left, toIndex: right, dimOutside: true }]
          : undefined,
        aggregates: has("foundIndex") ? { "found at": vars.foundIndex as number } : undefined,
        pointerRoles,
      };
    }
    case "LinearSearch": {
      const found = num(vars.found);
      return {
        version: 1,
        headerText: has("target") ? `target = ${vars.target}` : undefined,
        captionKind,
        aggregates: found !== undefined
          ? { "found at": found >= 0 ? found : "not found" }
          : undefined,
        pointerRoles,
      };
    }
    case "Kadane": {
      return {
        version: 1,
        captionKind,
        aggregates: has("maxSum") ? { "max sum": vars.maxSum as number } : undefined,
        pointerRoles,
      };
    }
    default:
      return undefined;
  }
}

function toStepAction(op: RuntimeOperation): StepAction {
  switch (op.type) {
    case "Compare": return { type: "Compare", a: op.aId, b: op.bId };
    case "Swap": return { type: "Swap", a: op.aId, b: op.bId };
    case "Set": return { type: "Set", id: op.id, value: op.value };
    case "Insert": return { type: "Insert", id: op.id, value: op.value };
    case "Delete": return { type: "Delete", id: op.id };
  }
}
 
function actionHighlights(opType: string, aId?: string, bId?: string): Highlight[] {
  if (opType === "Compare" && aId && bId) {
    return [{ targetId: aId, kind: "compare" }, { targetId: bId, kind: "compare" }];
  }
  if (opType === "Swap" && aId && bId) {
    return [{ targetId: aId, kind: "swap" }, { targetId: bId, kind: "swap" }];
  }
  return [];
}
 
export class AlgorithmRunner {
  run(algorithm: IAlgorithm, initial: Entry<number>[], params?: Readonly<Record<string, number>>): readonly Step[] {
    const dsType = algorithm.descriptor.supportedDS;
    const seed = dsType === "array" ? initial : [];
    const collection = new RuntimeFactory().create(dsType, seed);
    const stats = new StatisticsCollector();
    const guard = new ExecutionGuard({ maxSteps: DEFAULT_MAX_STEPS });
    const executor = new OperationExecutor(collection, stats, guard);
    const stepBuilder = new StepBuilder();
    const callStack = new CallStack();
 
    const steps: Step[] = [];
    const currentVars: Record<string, unknown> = {};
    // Frozen line + locals for each frame, keyed by frameId — updated for the
    // active (top) frame on every emit, so a suspended caller keeps showing
    // the state it was in at the moment it called into a nested frame.
    const frameState = new Map<string, { line: number; variables: Record<string, unknown> }>();
    // Algorithms pop their frames before run() returns, so the trailing summary
    // step would otherwise report an empty stack. Reuse the last real one.
    let lastFrames: readonly CallStackFrame[] = [];

    const ctx: AlgorithmRunContext = {
      emit: (op, line, opts) => {
        const result = executor.execute(op);
        const frame = callStack.current();
        const aId = "aId" in op ? op.aId : undefined;
        const bId = "bId" in op ? op.bId : undefined;

        if (!result.ok) {
          steps.push(
            stepBuilder.buildError(
              collection,
              stats,
              { line, frameId: frame?.frameId },
              result.error?.message ?? "unknown error",
              "InvalidOperation"
            )
          );
          return;
        }

        let pointers: Pointer[];
        if (opts?.pointers) {
          pointers = [...opts.pointers];
        } else {
          // No explicit labels supplied — infer one from whichever setVar'd
          // loop variable currently points at this entry (falls back to a
          // literal [index], then "a"/"b") instead of hardcoding "j"/"j+1",
          // which was only ever accurate for bubble sort's adjacent compare.
          const idByPos = new Map(collection.entries().map((e, i) => [i, e.id]));
          const labelFor = (id: string, fallback: string): string => {
            for (const [name, val] of Object.entries(currentVars)) {
              if (typeof val === "number" && Number.isInteger(val) && idByPos.get(val) === id) return name;
            }
            for (const [pos, entryId] of idByPos) {
              if (entryId === id) return `[${pos}]`;
            }
            return fallback;
          };
          pointers = [];
          if (aId) pointers.push({ label: labelFor(aId, "a"), targetId: aId });
          if (bId && bId !== aId) pointers.push({ label: labelFor(bId, "b"), targetId: bId });
        }

        let message: string;
        if (opts?.message !== undefined) {
          message = opts.message;
        } else {
          // Build a human-readable message from the collection's current entries
          const entryMap = new Map(collection.entries().map((e) => [e.id, e.value]));
          const aVal = aId != null ? entryMap.get(aId) : undefined;
          const bVal = bId != null ? entryMap.get(bId) : undefined;
          message =
            aVal != null && bVal != null && typeof aVal !== "object" && typeof bVal !== "object"
              ? `${op.type} ${aVal}, ${bVal}`
              : op.type;
        }

        const viz = buildViz(algorithm.descriptor.name, currentVars, pointers.map((p) => p.label));
        const { __captionKind, ...visibleVars } = currentVars;
        if (frame) frameState.set(frame.frameId, { line, variables: { ...visibleVars } });
        const callStackFrames: CallStackFrame[] = callStack.snapshot().map((f) => {
          const state = frameState.get(f.frameId);
          return { functionName: f.functionName, line: state?.line ?? line, variables: state?.variables ?? {} };
        });
        if (callStackFrames.length > 0) lastFrames = callStackFrames;
        steps.push(
          stepBuilder.build({
            action: toStepAction(op),
            collection,
            stats,
            lineRef: { line, frameId: frame?.frameId },
            pointers,
            highlight: actionHighlights(op.type, aId, bId),
            variables: { ...visibleVars },
            callStack: callStackFrames,
            message,
            viz,
          })
        );
      },
      pushFrame: (name) => callStack.push(name).frameId,
      popFrame: () => { callStack.pop(); },
      setVar: (name: string, value: unknown) => { currentVars[name] = value; },
    };

    algorithm.run(initial, ctx, params);

    // Final step: once the algorithm has produced all its real steps, add one
    // more that summarizes the result — either the algorithm's tracked
    // aggregates (max len, found at, ...) or, when there are none, the
    // collection's final contents (e.g. the sorted array).
    if (steps.length > 0) {
      const finalViz = buildViz(algorithm.descriptor.name, currentVars, []);
      const aggregateEntries = Object.entries(finalViz?.aggregates ?? {});
      const entries = collection.entries();
      const formatValue = (v: unknown): string =>
        typeof v === "number" ? String(v)
        : v && typeof v === "object" && "key" in v && "value" in v
          ? `${(v as { key: unknown }).key}:${(v as { value: unknown }).value}`
          : String(v);
      const message = aggregateEntries.length > 0
        ? `Result — ${aggregateEntries.map(([k, v]) => `${k}: ${v}`).join(", ")}`
        : `Result: [${entries.map((e) => formatValue(e.value)).join(", ")}]`;
      const fallbackId = entries[0]?.id ?? "n0";
      const frame = callStack.current();
      const { __captionKind, ...visibleVars } = currentVars;
      steps.push(
        stepBuilder.build({
          action: { type: "Compare", a: fallbackId, b: fallbackId },
          collection,
          stats,
          lineRef: { line: steps[steps.length - 1].lineRef.line, frameId: frame?.frameId },
          pointers: [],
          highlight: [],
          message,
          variables: { ...visibleVars },
          callStack: lastFrames,
          viz: { ...finalViz, version: 1, captionKind: "hit" },
        })
      );
    }

    return steps;
  }
}
