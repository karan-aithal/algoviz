import { InvalidOperationError } from "@algoviz/shared";
import type { Entry } from "../../models/Entry";
import type { IRuntimeCollection } from "../collections/IRuntimeCollection";
import type { RuntimeOperation } from "../operations/RuntimeOperation";
import type { StackSnapshot } from "../../models/snapshots/Snapshot";

export class StackCollection implements IRuntimeCollection<number> {
  readonly dsType = "stack" as const;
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
          throw new InvalidOperationError("pop on empty stack");
        }
        const top = this.items[this.items.length - 1];
        if (top.id !== op.id) {
          throw new InvalidOperationError(`delete must target top of stack: ${op.id}`);
        }
        this.items.pop();
        return;
      }
      case "Compare": {
        return;
      }
      case "Swap": {
        throw new InvalidOperationError("swap not supported on stack");
      }
    }
  }

  snapshot(): StackSnapshot {
    return { type: "stack", version: 1, entries: [...this.items] };
  }

  entries(): readonly Entry<number>[] {
    return this.items;
  }
}