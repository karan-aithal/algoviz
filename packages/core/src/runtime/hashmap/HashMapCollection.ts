import { InvalidOperationError } from "@algoviz/shared";
import type { Entry } from "../../models/Entry";
import type { IRuntimeCollection } from "../collections/IRuntimeCollection";
import type { RuntimeOperation } from "../operations/RuntimeOperation";
import type { HashMapSnapshot } from "../../models/snapshots/Snapshot";

type MapEntryValue = { key: string; value: number };

export class HashMapCollection implements IRuntimeCollection<MapEntryValue> {
  readonly dsType = "hashmap" as const;
  private items: Entry<MapEntryValue>[];

  constructor(initial: Entry<MapEntryValue>[] = []) {
    this.items = [...initial];
  }

  private indexOf(id: string): number {
    return this.items.findIndex((e) => e.id === id);
  }

  apply(op: RuntimeOperation): void {
    switch (op.type) {
      case "Insert": {
        const idx = this.indexOf(op.id);
        const value = op.value as MapEntryValue;
        if (idx === -1) this.items.push({ id: op.id, value });
        else this.items[idx] = { id: op.id, value };
        return;
      }
      case "Delete": {
        const idx = this.indexOf(op.id);
        if (idx === -1) throw new InvalidOperationError(`key not found: ${op.id}`);
        this.items.splice(idx, 1);
        return;
      }
      case "Compare": {
        if (this.indexOf(op.aId) === -1) throw new InvalidOperationError(`key not found: ${op.aId}`);
        if (this.indexOf(op.bId) === -1) throw new InvalidOperationError(`key not found: ${op.bId}`);
        return;
      }
      case "Swap": {
        throw new InvalidOperationError("swap not supported on hashmap");
      }
    }
  }

  snapshot(): HashMapSnapshot {
    return { type: "hashmap", version: 1, entries: [...this.items] };
  }

  entries(): readonly Entry<MapEntryValue>[] {
    return this.items;
  }
}