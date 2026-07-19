import type { Entry } from "@algoviz/core/src/models/Entry";
import { Complexity } from "@algoviz/shared";
import type { IAlgorithmDescriptor } from "@algoviz/core/interfaces/IAlgorithmDescriptor";
import type { IAlgorithm, AlgorithmRunContext } from "../../IAlgorithm";

export class TwoSum implements IAlgorithm {
  readonly descriptor: IAlgorithmDescriptor = {
    name: "TwoSum",
    complexity: { time: Complexity.ON, space: Complexity.ON },
    supportedDS: "hashmap",
    supportsRecursion: false,
  };

  run(initial: Entry<number>[], ctx: AlgorithmRunContext): void {
    ctx.pushFrame("twoSum");
    if (initial.length < 2) { ctx.popFrame(); return; }
    // Deterministic target: guarantees indices 0 and 1 form a valid pair.
    const target = initial[0].value + initial[1].value;
    ctx.setVar("target", target);

    const seen = new Map<number, string>(); // value -> id
    for (let i = 0; i < initial.length; i++) {
      const { id, value } = initial[i];
      const complement = target - value;
      if (seen.has(complement)) {
        const otherId = seen.get(complement)!;
        ctx.setVar("__captionKind", "hit");
        ctx.emit(
          { type: "Compare", aId: otherId, bId: id },
          8,
          { pointers: [{ label: "i", targetId: id }], message: `Found pair: ${complement} + ${value} = ${target}` }
        );
        ctx.setVar("found", true);
        break;
      }
      ctx.setVar("__captionKind", "expand");
      ctx.emit(
        { type: "Insert", id, value: { key: String(value), value: i } },
        6,
        { pointers: [{ label: "i", targetId: id }], message: `Insert ${value} into seen` }
      );
      seen.set(value, id);
    }
    ctx.popFrame();
  }
}
