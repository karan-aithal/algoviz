import type { Entry } from "@algoviz/core/src/models/Entry";
import { Complexity } from "@algoviz/shared";
import type { IAlgorithmDescriptor } from "@algoviz/core/interfaces/IAlgorithmDescriptor";
import type { IAlgorithm, AlgorithmRunContext } from "../../IAlgorithm";

// Longest window with all-distinct values (classic two-pointer variable window).
export class SlidingWindow implements IAlgorithm {
  readonly descriptor: IAlgorithmDescriptor = {
    name: "SlidingWindow",
    complexity: { time: Complexity.ON, space: Complexity.ON },
    supportedDS: "array",
    supportsRecursion: false,
  };

  run(initial: Entry<number>[], ctx: AlgorithmRunContext): void {
    if (initial.length === 0) return;
    ctx.pushFrame("slidingWindow");
    const inWindow = new Set<number>();
    let left = 0;
    let maxLen = 0;
    ctx.setVar("left", left);
    ctx.setVar("maxLen", maxLen);

    for (let right = 0; right < initial.length; right++) {
      ctx.setVar("right", right);
      while (inWindow.has(initial[right].value)) {
        ctx.setVar("__captionKind", "shrink");
        ctx.emit(
          { type: "Compare", aId: initial[left].id, bId: initial[right].id },
          6,
          {
            pointers: [{ label: "left", targetId: initial[left].id }, { label: "right", targetId: initial[right].id }],
            message: `Duplicate ${initial[right].value} — shrink window from left`,
          }
        );
        inWindow.delete(initial[left].value);
        left++;
        ctx.setVar("left", left);
      }
      inWindow.add(initial[right].value);
      const windowLen = right - left + 1;
      ctx.setVar("windowLen", windowLen);
      if (windowLen > maxLen) { maxLen = windowLen; ctx.setVar("maxLen", maxLen); }
      ctx.setVar("__captionKind", "expand");
      ctx.emit(
        { type: "Compare", aId: initial[left].id, bId: initial[right].id },
        11,
        {
          pointers: [{ label: "left", targetId: initial[left].id }, { label: "right", targetId: initial[right].id }],
          message: `Window [${left}, ${right}] size ${windowLen}, max ${maxLen}`,
        }
      );
    }
    ctx.popFrame();
  }
}
