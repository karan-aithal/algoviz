import { InvalidOperationError } from "@algoviz/shared";
import type { Entry } from "../../models/Entry";
import type { IRuntimeCollection } from "../collections/IRuntimeCollection";
import type { RuntimeOperation } from "../operations/RuntimeOperation";
import type { HashSetSnapshot } from "../../models/snapshots/Snapshot";


export class HashSetCollection implements IRuntimeCollection<number> {
  readonly dsType = "hashset" as const;
  private items: Entry<number>[];

  constructor(initial: Entry<number>[] = []) {
    this.items = [...initial];
  }

  private indexOf(id: string): number {
    return this.items.findIndex((e) => e.id === id);
  }

  apply(op: RuntimeOperation): void {
    switch (op.type) {
      case "Insert": {
        if (this.indexOf(op.id) !== -1) return;
        this.items.push({ id: op.id, value: op.value as number });
        return;
      }
      case "Delete": {
        const idx = this.indexOf(op.id);
        if (idx === -1) throw new InvalidOperationError(`member not found: ${op.id}`);
        this.items.splice(idx, 1);
        return;
      }
      case "Compare": {
        if (this.indexOf(op.aId) === -1) throw new InvalidOperationError(`member not found: ${op.aId}`);
        if (this.indexOf(op.bId) === -1) throw new InvalidOperationError(`member not found: ${op.bId}`);
        return;
      }
      case "Swap": {
        throw new InvalidOperationError("swap not supported on hashset");
      }
    }
  }

  snapshot(): HashSetSnapshot {
    return { type: "hashset", version: 1, entries: [...this.items] };
  }

  entries(): readonly Entry<number>[] {
    return this.items;
  }
}