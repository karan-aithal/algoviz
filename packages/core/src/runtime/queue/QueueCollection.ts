import { InvalidOperationError } from "@algoviz/shared";
import type { Entry } from "../../models/Entry";
import type { IRuntimeCollection } from "../collections/IRuntimeCollection";
import type { RuntimeOperation } from "../operations/RuntimeOperation";
import type { QueueSnapshot } from "../../models/snapshots/Snapshot";

export class QueueCollection implements IRuntimeCollection<number> {
  readonly dsType = "queue" as const;
  private items: Entry<number>[];

  constructor(initial: Entry<number>[] = []) {
    this.items = [...initial];
  }

  apply(op: RuntimeOperation): void {
    switch (op.type) {
      case "Insert": {
        this.items.push({ id: op.id, value: op.value as number });
        return;
      }
      case "Delete": {
        if (this.items.length === 0) {
          throw new InvalidOperationError("dequeue on empty queue");
        }
        const front = this.items[0];
        if (front.id !== op.id) {
          throw new InvalidOperationError(`delete must target front of queue: ${op.id}`);
        }
        this.items.shift();
        return;
      }
      case "Compare": {
        return;
      }
      case "Swap": {
        throw new InvalidOperationError("swap not supported on queue");
      }
    }
  }

  snapshot(): QueueSnapshot {
    return { type: "queue", version: 1, entries: [...this.items] };
  }

  entries(): readonly Entry<number>[] {
    return this.items;
  }
}