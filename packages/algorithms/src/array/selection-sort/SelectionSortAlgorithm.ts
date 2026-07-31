import type { Entry } from "@algoviz/core/models/Entry";
import { Complexity } from "@algoviz/shared";
import type { IAlgorithmDescriptor } from "@algoviz/core/interfaces/IAlgorithmDescriptor";
import type { IAlgorithm, AlgorithmRunContext } from "../../IAlgorithm";

export class SelectionSort implements IAlgorithm {
  readonly descriptor: IAlgorithmDescriptor = {
    name: "SelectionSort",
    complexity: { time: Complexity.ON2, space: Complexity.O1 },
    supportedDS: "array",
    supportsRecursion: false,
  };

  run(initial: Entry<number>[], ctx: AlgorithmRunContext): void {
    ctx.pushFrame("selectionSort");
    const order = initial.map((e) => e.id);
    const valueOf = new Map(initial.map((e) => [e.id, e.value]));
    const n = order.length;

    for (let i = 0; i < n - 1; i++) {
      let minIdx = i;
      ctx.setVar("i", i);
      ctx.setVar("minIdx", minIdx);
      for (let j = i + 1; j < n; j++) {
        ctx.setVar("j", j);
        ctx.emit({ type: "Compare", aId: order[minIdx], bId: order[j] }, 6, {
          pointers: [
            { label: "minIdx", targetId: order[minIdx] },
            { label: "j", targetId: order[j] },
          ],
        });
        if ((valueOf.get(order[j]) ?? 0) < (valueOf.get(order[minIdx]) ?? 0)) {
          minIdx = j;
          ctx.setVar("minIdx", minIdx);
        }
      }
      if (minIdx !== i) {
        ctx.emit({ type: "Swap", aId: order[i], bId: order[minIdx] }, 13, {
          pointers: [
            { label: "i", targetId: order[i] },
            { label: "minIdx", targetId: order[minIdx] },
          ],
        });
        [order[i], order[minIdx]] = [order[minIdx], order[i]];
      }
    }
    ctx.popFrame();
  }
}