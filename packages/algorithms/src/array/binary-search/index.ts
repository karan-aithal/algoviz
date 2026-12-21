import type { Entry } from "@algoviz/core/src/models/Entry";
import { Complexity } from "@algoviz/shared";
import type { IAlgorithmDescriptor } from "@algoviz/core/interfaces/IAlgorithmDescriptor";
import type { IAlgorithm, AlgorithmRunContext } from "../../IAlgorithm";

// Requires sorted input (standard binary search contract — same as real-world usage).
export class BinarySearch implements IAlgorithm {
  readonly descriptor: IAlgorithmDescriptor = {
    name: "BinarySearch",
    complexity: { time: Complexity.OLogN, space: Complexity.O1 },
    supportedDS: "array",
    supportsRecursion: false,
  };

  run(initial: Entry<number>[], ctx: AlgorithmRunContext, params?: Readonly<Record<string, number>>): void {
    if (initial.length === 0) return;
    ctx.pushFrame("binarySearch");
    // Deterministic default: guarantees a hit. A user-supplied target overrides
    // this (may not find a match — that's expected, mirrors real binary search).
    const target = params?.target ?? initial[Math.floor(initial.length / 2)].value;
    ctx.setVar("target", target);

    let left = 0;
    let right = initial.length - 1;
    while (left <= right) {
      const mid = (left + right) >> 1;
      const midVal = initial[mid].value;
      const outcome = midVal === target ? "hit" : midVal < target ? "go right" : "go left";
      ctx.setVar("left", left);
      ctx.setVar("right", right);
      ctx.setVar("mid", mid);
      ctx.setVar("midVal", midVal);
      ctx.setVar("outcome", outcome);
      // Set before emit (not after) so a hit's own step actually carries foundIndex.
      if (midVal === target) ctx.setVar("foundIndex", mid);
      ctx.setVar("__captionKind", outcome === "hit" ? "hit" : "shrink");
      ctx.emit(
        { type: "Compare", aId: initial[left].id, bId: initial[right].id },
        7,
        {
          pointers: [
            { label: "left", targetId: initial[left].id },
            { label: "right", targetId: initial[right].id },
            { label: "mid", targetId: initial[mid].id },
          ],
          message: `mid=${midVal} target=${target}: ${outcome}`,
        }
      );
      if (midVal === target) break;
      if (midVal < target) left = mid + 1; else right = mid - 1;
    }
    ctx.popFrame();
  }
}
