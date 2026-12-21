import { InvalidOperationError } from "@algoviz/shared";
import type { Entry } from "../../models/Entry";
import type { IRuntimeCollection } from "../collections/IRuntimeCollection";
import type { RuntimeOperation } from "../operations/RuntimeOperation";
import type { ArraySnapshot } from "../../models/snapshots/Snapshot";


export class ArrayCollection implements IRuntimeCollection<number> {
  readonly dsType = "array" as const;
  private items: Entry<number>[];

  constructor(initial: Entry<number>[]) {
    this.items = [...initial];
  }

  private indexOf(id: string): number {
    const idx = this.items.findIndex((e) => e.id === id);
    if (idx === -1) throw new InvalidOperationError(`array entry not found: ${id}`);
    return idx;
  }

  apply(op: RuntimeOperation): void {
    switch (op.type) {
      case "Swap": {
        const i = this.indexOf(op.aId);
        const j = this.indexOf(op.bId);
        [this.items[i], this.items[j]] = [this.items[j], this.items[i]];
        return;
      }
      case "Compare": {
        this.indexOf(op.aId);
        this.indexOf(op.bId);
        return;
      }
      case "Set": {
        // Replace, never mutate: earlier snapshots share these entry objects
        this.items[this.indexOf(op.id)] = { id: op.id, value: op.value as number };
        return;
      }
      case "Insert": {
        const idx = op.atIndex ?? this.items.length;
        if (idx < 0 || idx > this.items.length) {
          throw new InvalidOperationError(`insert index out of bounds: ${idx}`);
        }
        this.items.splice(idx, 0, { id: op.id, value: op.value as number });
        return;
      }
      case "Delete": {
        const idx = this.indexOf(op.id);
        this.items.splice(idx, 1);
        return;
      }
    }
  }

  snapshot(): ArraySnapshot {
    return { type: "array", version: 1, entries: [...this.items] };
  }

  entries(): readonly Entry<number>[] {
    return this.items;
  }
}