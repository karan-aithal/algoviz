import type { Id } from "@algoviz/shared";
import type { Step, RunningStats, CallStackFrame } from "../../models/Step";
import type { StepAction } from "../../models/actions/StepAction";
import type { Pointer } from "../../models/Pointer";
import type { Highlight } from "../../models/Highlight";
import type { SourceLocation } from "../../models/SourceLocation";
import type { Snapshot } from "../../models/snapshots/Snapshot";
import type { IRuntimeCollection } from "../collections/IRuntimeCollection";
import { StatisticsCollector } from "../statistics/StatisticsCollector";
import type { VizHints } from "../../models/VizHints";

let stepCounter = 0;
function nextStepId(): Id {
  return `step_${stepCounter++}`;
}

export interface BuildStepInput {
  readonly action: StepAction;
  readonly collection: IRuntimeCollection;
  readonly stats: StatisticsCollector;
  readonly lineRef: SourceLocation;
  readonly pointers?: readonly Pointer[];
  readonly highlight?: readonly Highlight[];
  readonly message?: string;
  readonly isBreakpoint?: boolean;
  readonly variables?: Record<string, unknown>;
  readonly callStack?: readonly CallStackFrame[];
  readonly viz?: VizHints;
}

export class StepBuilder {
  build(input: BuildStepInput): Step {
    return {
      stepId: nextStepId(),
      lineRef: input.lineRef,
      dsSnapshot: input.collection.snapshot() as Snapshot,
      pointers: input.pointers ?? [],
      highlight: input.highlight ?? [],
      action: input.action,
      message: input.message ?? "",
      isBreakpoint: input.isBreakpoint ?? false,
      runningStats: input.stats.snapshot() as RunningStats,
      variables: input.variables,
      callStack: input.callStack,
      viz: input.viz,
    };
  }

  buildError(
    collection: IRuntimeCollection,
    stats: StatisticsCollector,
    lineRef: SourceLocation,
    message: string,
    code: string
  ): Step {
    return this.build({
      action: { type: "ErrorOccurred", message, code },
      collection,
      stats,
      lineRef,
      message,
      highlight: [],
    });
  }

  // Stub for future step-compaction/diffing. No-op for now.
  merge(steps: readonly Step[]): readonly Step[] {
    return steps;
  }
}