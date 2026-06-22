import type { Entry } from "../../models/Entry";
import type { RuntimeOperation } from "../operations/RuntimeOperation";
import type { Snapshot } from "../../models/snapshots/Snapshot";


export interface IRuntimeCollection<T = unknown> {
  readonly dsType: Snapshot["type"];
  apply(op: RuntimeOperation): void;
  snapshot(): Snapshot;
  entries(): readonly Entry<T>[];
}