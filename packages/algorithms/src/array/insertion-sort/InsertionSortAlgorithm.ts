import type { Entry } from "@algoviz/core/models/Entry";
import { Complexity } from "@algoviz/shared";
import type { IAlgorithmDescriptor } from "@algoviz/core/interfaces/IAlgorithmDescriptor";
import type { IAlgorithm, AlgorithmRunContext } from "../../IAlgorithm";

export class InsertionSort implements IAlgorithm {
  readonly descriptor: IAlgorithmDescriptor = {
    name: "InsertionSort",
    complexity: { time: Complexity.ON2, space: Complexity.O1 },
    supportedDS: "array",
    supportsRecursion: false,
  };

  run(initial: Entry<number>[], ctx: AlgorithmRunContext): void {
    ctx.pushFrame("insertionSort");
    const order = initial.map((e) => e.id);
    const valueOf = new Map(initial.map((e) => [e.id, e.value]));
    const n = order.length;

    for (let i = 1; i < n; i++) {
      ctx.setVar("i", i);
      let j = i;
      ctx.setVar("j", j);
      while (j > 0) {
        ctx.emit({ type: "Compare", aId: order[j - 1], bId: order[j] }, 5, {
          pointers: [
            { label: "j-1", targetId: order[j - 1] },
            { label: "j", targetId: order[j] },
          ],
        });
        if ((valueOf.get(order[j - 1]) ?? 0) > (valueOf.get(order[j]) ?? 0)) {
          ctx.emit({ type: "Swap", aId: order[j - 1], bId: order[j] }, 8, {
            pointers: [
              { label: "j-1", targetId: order[j - 1] },
              { label: "j", targetId: order[j] },
            ],
          });
          [order[j - 1], order[j]] = [order[j], order[j - 1]];
          j--;
          ctx.setVar("j", j);
        } else {
          break;
        }
      }
    }
    ctx.popFrame();
  }
}