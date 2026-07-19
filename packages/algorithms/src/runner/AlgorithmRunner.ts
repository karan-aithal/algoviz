import type { Entry } from "@algoviz/core/models/Entry";
import type { Step } from "@algoviz/core/models/Step";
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

function toStepAction(op: RuntimeOperation): StepAction {
  switch (op.type) {
    case "Compare": return { type: "Compare", a: op.aId, b: op.bId };
    case "Swap": return { type: "Swap", a: op.aId, b: op.bId };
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
  run(algorithm: IAlgorithm, initial: Entry<number>[]): readonly Step[] {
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
          pointers = [];
          if (aId) pointers.push({ label: "j", targetId: aId });
          if (bId) pointers.push({ label: "j+1", targetId: bId });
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

        steps.push(
          stepBuilder.build({
            action: toStepAction(op),
            collection,
            stats,
            lineRef: { line, frameId: frame?.frameId },
            pointers,
            highlight: actionHighlights(op.type, aId, bId),
            variables: { ...currentVars },
            message,
          })
        );
      },
      pushFrame: (name) => callStack.push(name).frameId,
      popFrame: () => { callStack.pop(); },
      setVar: (name: string, value: unknown) => { currentVars[name] = value; },
    };

    algorithm.run(initial, ctx);
    return steps;
  }
}
