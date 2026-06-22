import { Entry } from "@algoviz/core/models/Entry";
import { Complexity } from "@algoviz/shared";
import { IAlgorithmDescriptor } from "@algoviz/core/interfaces/IAlgorithmDescriptor";
import { IAlgorithm, AlgorithmRunContext } from "../../IAlgorithm";

// Input entries represent char codes: '(' = 1, ')' = 2 (encoded as numbers for DS uniformity)
export class BalancedParens implements IAlgorithm {
  readonly descriptor: IAlgorithmDescriptor = {
    name: "BalancedParens",
    complexity: { time: Complexity.ON, space: Complexity.ON },
    supportedDS: "stack",
    supportsRecursion: false,
  };

  run(initial: Entry<number>[], ctx: AlgorithmRunContext): void {
    ctx.pushFrame("isBalanced");
    const localStack: string[] = [];
    for (const entry of initial) {
      if (entry.value === 1) {
        ctx.emit({ type: "Insert", id: entry.id, value: entry.value }, 10);
        localStack.push(entry.id);
      } else {
        const topId = localStack.pop();
        if (topId) ctx.emit({ type: "Delete", id: topId }, 11);
      }
    }
    ctx.popFrame();
  }
}