import type { RunningStats } from "../../models/Step";

export class StatisticsCollector {
  private comparisons = 0;
  private swaps = 0;
  private inserts = 0;
  private deletes = 0;
 
  recordCompare(): void { this.comparisons++; }
  recordSwap(): void { this.swaps++; }
  recordInsert(): void { this.inserts++; }
  recordDelete(): void { this.deletes++; }
 
  snapshot(): RunningStats {
    return {
      comparisons: this.comparisons,
      swaps: this.swaps,
      inserts: this.inserts,
      deletes: this.deletes,
    };
  }
}
 