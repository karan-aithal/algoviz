import type { Entry } from "@algoviz/core/src/models/Entry";
import { Complexity } from "@algoviz/shared";
import type { IAlgorithmDescriptor } from "@algoviz/core/interfaces/IAlgorithmDescriptor";
import type { IAlgorithm, AlgorithmRunContext } from "../../IAlgorithm";

export class Kadane implements IAlgorithm {
  readonly descriptor: IAlgorithmDescriptor = {
    name: "Kadane",
    complexity: { time: Complexity.ON, space: Complexity.O1 },
    supportedDS: "array",
    supportsRecursion: false,
  };

  run(initial: Entry<number>[], ctx: AlgorithmRunContext): void {
    if (initial.length === 0) return;
    ctx.pushFrame("kadane");
    let currentSum = initial[0].value;
    let maxSum = currentSum;
    let start = 0;
    ctx.setVar("maxSum", maxSum);
    ctx.setVar("currentSum", currentSum);
    ctx.setVar("start", start);

    for (let i = 1; i < initial.length; i++) {
      if (currentSum < 0) { currentSum = initial[i].value; start = i; }
      else { currentSum += initial[i].value; }
      ctx.setVar("i", i);
      ctx.setVar("currentSum", currentSum);
      ctx.setVar("start", start);
      ctx.emit(
        { type: "Compare", aId: initial[start].id, bId: initial[i].id },
        8,
        {
          pointers: [{ label: "i", targetId: initial[i].id }],
          message: `Window [${start}, ${i}] sum=${currentSum}`,
        }
      );
      if (currentSum > maxSum) { maxSum = currentSum; ctx.setVar("maxSum", maxSum); }
    }
    ctx.popFrame();
  }
}
