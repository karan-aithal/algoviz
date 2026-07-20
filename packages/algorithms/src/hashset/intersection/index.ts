import type { Entry } from "@algoviz/core/src/models/Entry";
import { Complexity } from "@algoviz/shared";
import type { IAlgorithmDescriptor } from "@algoviz/core/interfaces/IAlgorithmDescriptor";
import type { IAlgorithm, AlgorithmRunContext } from "../../IAlgorithm";

// Single-input constraint (IAlgorithm.run takes one Entry<number>[]): the first half of the
// input array stands in for "set A", the second half for "set B" being checked against it.
export class Intersection implements IAlgorithm {
  readonly descriptor: IAlgorithmDescriptor = {
    name: "Intersection",
    complexity: { time: Complexity.ON, space: Complexity.ON },
    supportedDS: "hashset",
    supportsRecursion: false,
  };

  run(initial: Entry<number>[], ctx: AlgorithmRunContext): void {
    ctx.pushFrame("intersection");
    const mid = Math.ceil(initial.length / 2);
    const setA = initial.slice(0, mid);
    const setB = initial.slice(mid);
    ctx.setVar("mid", mid);

    const idForValue = new Map<number, string>();
    for (const { id, value } of setA) {
      ctx.setVar("value", value);
      if (idForValue.has(value)) continue;
      ctx.emit({ type: "Insert", id, value }, 6, { message: `Insert ${value} from A` });
      idForValue.set(value, id);
    }

    let count = 0;
    ctx.setVar("intersectionCount", count);
    for (const { id, value } of setB) {
      ctx.setVar("value", value);
      const aId = idForValue.get(value);
      if (aId === undefined) continue; // not in A — nothing to visualize without inserting
      ctx.emit(
        { type: "Insert", id, value },
        10,
        { pointers: [{ label: "i", targetId: id }], message: `${value} found in both — intersection` }
      );
      ctx.setVar("__captionKind", "hit");
      ctx.emit(
        { type: "Compare", aId, bId: id },
        10,
        { pointers: [{ label: "i", targetId: id }], message: `Confirm ${value} in A and B` }
      );
      count += 1;
      ctx.setVar("intersectionCount", count);
    }
    ctx.popFrame();
  }
}
