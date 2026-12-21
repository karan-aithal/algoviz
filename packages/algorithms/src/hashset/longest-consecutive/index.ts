import type { Entry } from "@algoviz/core/src/models/Entry";
import { Complexity } from "@algoviz/shared";
import type { IAlgorithmDescriptor } from "@algoviz/core/interfaces/IAlgorithmDescriptor";
import type { IAlgorithm, AlgorithmRunContext } from "../../IAlgorithm";

export class LongestConsecutive implements IAlgorithm {
  readonly descriptor: IAlgorithmDescriptor = {
    name: "LongestConsecutive",
    complexity: { time: Complexity.ON, space: Complexity.ON },
    supportedDS: "hashset",
    supportsRecursion: false,
  };

  run(initial: Entry<number>[], ctx: AlgorithmRunContext): void {
    ctx.pushFrame("longestConsecutive");
    const idForValue = new Map<number, string>();
    for (const { id, value } of initial) {
      ctx.setVar("value", value);
      if (idForValue.has(value)) continue; // dedup by value first
      ctx.emit({ type: "Insert", id, value }, 5, { message: `Insert ${value}` });
      idForValue.set(value, id);
    }

    let best = 0;
    ctx.setVar("longest", best);
    for (const [value, id] of idForValue) {
      ctx.setVar("value", value);
      if (idForValue.has(value - 1)) continue; // not a chain start
      let length = 1;
      let currentId = id;
      let currentValue = value;
      ctx.setVar("length", length);
      ctx.setVar("currentValue", currentValue);
      while (idForValue.has(currentValue + 1)) {
        const nextId = idForValue.get(currentValue + 1)!;
        ctx.emit(
          { type: "Compare", aId: currentId, bId: nextId },
          10,
          { pointers: [{ label: "i", targetId: nextId }], message: `${currentValue} → ${currentValue + 1} (chain length ${length + 1})` }
        );
        currentId = nextId;
        currentValue += 1;
        length += 1;
        ctx.setVar("length", length);
        ctx.setVar("currentValue", currentValue);
      }
      if (length > best) { best = length; ctx.setVar("longest", best); }
    }
    ctx.popFrame();
  }
}
