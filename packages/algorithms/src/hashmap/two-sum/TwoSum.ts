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

  run(initial: Entry<number>[], ctx: AlgorithmRunContext, params?: Readonly<Record<string, number>>): void {
    ctx.pushFrame("twoSum");
    if (initial.length < 2) { ctx.popFrame(); return; }
    // Deterministic default: guarantees indices 0 and 1 form a valid pair.
    // A user-supplied target overrides this (may not find a match — that's expected).
    const target = params?.target ?? initial[0].value + initial[1].value;
    ctx.setVar("target", target);

    ctx.setVar("__pair__", "not found");
    const seen = new Map<number, { id: string; index: number }>(); // value -> {id, index}
    for (let i = 0; i < initial.length; i++) {
      const { id, value } = initial[i];
      const complement = target - value;
      ctx.setVar("i", i);
      ctx.setVar("value", value);
      ctx.setVar("complement", complement);
      if (seen.has(complement)) {
        const other = seen.get(complement)!;
        // Insert the current element before comparing — the collection only
        // validates ops against entries it actually holds, and this element
        // was never inserted on the match path, so Compare would reference a
        // nonexistent id ("key not found") without this.
        ctx.emit(
          { type: "Insert", id, value: { key: String(value), value: i } },
          6,
          { pointers: [{ label: "i", targetId: id }], message: `Insert ${value} into seen` }
        );
        ctx.setVar("__captionKind", "hit");
        ctx.setVar("__pair__", `[${other.index}, ${i}] → ${complement} + ${value} = ${target}`);
        ctx.emit(
          { type: "Compare", aId: other.id, bId: id },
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
      seen.set(value, { id, index: i });
    }
    ctx.popFrame();
  }
}
