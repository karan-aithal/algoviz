
//----------



import type { Id } from "@algoviz/shared";
import type { Snapshot } from "./snapshots/Snapshot";
import type { StepAction } from "./actions/StepAction";
import type { Pointer } from "./Pointer";
import type { Highlight } from "./Highlight";
import type { SourceLocation } from "./SourceLocation";
import type { VizHints } from "./VizHints";

export interface RunningStats {
  readonly comparisons: number;
  readonly swaps: number;
  readonly inserts: number;
  readonly deletes: number;
}

export interface CallStackFrame {
  readonly functionName: string;
  readonly line: number;
  readonly variables: Record<string, unknown>;
}

export interface Step {
  readonly stepId: Id;
  readonly lineRef: SourceLocation;
  readonly dsSnapshot: Snapshot;
  readonly pointers: readonly Pointer[];
  readonly highlight: readonly Highlight[];
  readonly action: StepAction;
  readonly message: string;
  readonly isBreakpoint: boolean;
  readonly runningStats: RunningStats;
  readonly variables?: Record<string, unknown>;
  readonly callStack?: readonly CallStackFrame[];
  readonly viz?: VizHints;
  /** Set by the step producers: name of the primary array, and any other arrays. */
  arrayName?: string;
  allArrays?: Record<string, { id: string; value: number }[]>;
}