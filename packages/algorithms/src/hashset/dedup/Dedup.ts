import type { Entry } from "@algoviz/core/src/models/Entry";
import { Complexity } from "@algoviz/shared";
import type { IAlgorithmDescriptor } from "@algoviz/core/interfaces/IAlgorithmDescriptor";
import type { IAlgorithm, AlgorithmRunContext } from "../../IAlgorithm";

export class Dedup implements IAlgorithm {
  readonly descriptor: IAlgorithmDescriptor = {
    name: "Dedup",
    complexity: { time: Complexity.ON, space: Complexity.ON },
    supportedDS: "hashset",
    supportsRecursion: false,
  };

  run(initial: Entry<number>[], ctx: AlgorithmRunContext): void {
    ctx.pushFrame("dedup");
    const firstIdForValue = new Map<number, string>();
    for (const { id, value } of initial) {
      ctx.setVar("value", value);
      const existingId = firstIdForValue.get(value);
      if (existingId !== undefined) {
        ctx.emit(
          { type: "Compare", aId: existingId, bId: existingId },
          4,
          { pointers: [{ label: "i", targetId: id }], message: `${value} already seen — skip` }
        );
        continue;
      }
      ctx.emit(
        { type: "Insert", id, value },
        5,
        { pointers: [{ label: "i", targetId: id }], message: `Insert ${value} (new)` }
      );
      firstIdForValue.set(value, id);
    }
    ctx.popFrame();
  }
}
