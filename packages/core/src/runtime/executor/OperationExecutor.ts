import { InvalidOperationError } from "@algoviz/shared";
import type { IRuntimeCollection } from "../collections/IRuntimeCollection";
import type { RuntimeOperation } from "../operations/RuntimeOperation";
import { StatisticsCollector } from "../statistics/StatisticsCollector";
import { ExecutionGuard } from "./ExecutionGuard";

export interface OperationResult {
  readonly ok: boolean;
  readonly error?: InvalidOperationError;
}

export class OperationExecutor {
  private readonly collection: IRuntimeCollection;
  private readonly stats: StatisticsCollector;
  private readonly guard: ExecutionGuard;

  constructor(
    collection: IRuntimeCollection,
    stats: StatisticsCollector,
    guard: ExecutionGuard
  ) {
    this.collection = collection;
    this.stats = stats;
    this.guard = guard;
  }

  execute(op: RuntimeOperation): OperationResult {
    this.guard.tick();
    try {
      this.collection.apply(op);
      this.recordStat(op);
      return { ok: true };
    } catch (err) {
      if (err instanceof InvalidOperationError) {
        return { ok: false, error: err };
      }
      throw err;
    }
  }

  private recordStat(op: RuntimeOperation): void {
    switch (op.type) {
      case "Compare": this.stats.recordCompare(); return;
      case "Swap": this.stats.recordSwap(); return;
      case "Insert": this.stats.recordInsert(); return;
      case "Delete": this.stats.recordDelete(); return;
    }
  }
}