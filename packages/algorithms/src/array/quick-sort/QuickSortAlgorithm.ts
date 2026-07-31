import type { Entry } from "@algoviz/core/models/Entry";
import { Complexity } from "@algoviz/shared";
import type { IAlgorithmDescriptor } from "@algoviz/core/interfaces/IAlgorithmDescriptor";
import type { IAlgorithm, AlgorithmRunContext } from "../../IAlgorithm";

export class QuickSort implements IAlgorithm {
  readonly descriptor: IAlgorithmDescriptor = {
    name: "QuickSort",
    complexity: { time: Complexity.ONLogN, space: Complexity.OLogN },
    supportedDS: "array",
    supportsRecursion: true,
  };

  run(initial: Entry<number>[], ctx: AlgorithmRunContext): void {
    const order = initial.map((e) => e.id);
    const valueOf = new Map(initial.map((e) => [e.id, e.value]));

    const partition = (lo: number, hi: number): number => {
      ctx.pushFrame("partition");
      const pivotId = order[hi];
      let i = lo;
      ctx.setVar("i", i);
      for (let j = lo; j < hi; j++) {
        ctx.setVar("j", j);
        ctx.emit({ type: "Compare", aId: order[j], bId: pivotId }, 5, {
          pointers: [
            { label: "j", targetId: order[j] },
            { label: "pivot", targetId: pivotId },
          ],
        });
        if ((valueOf.get(order[j]) ?? 0) < (valueOf.get(pivotId) ?? 0)) {
          if (i !== j) {
            ctx.emit({ type: "Swap", aId: order[i], bId: order[j] }, 6, {
              pointers: [
                { label: "i", targetId: order[i] },
                { label: "j", targetId: order[j] },
              ],
            });
            [order[i], order[j]] = [order[j], order[i]];
          }
          i++;
          ctx.setVar("i", i);
        }
      }
      if (i !== hi) {
        ctx.emit({ type: "Swap", aId: order[i], bId: order[hi] }, 10, {
          pointers: [
            { label: "i", targetId: order[i] },
            { label: "pivot", targetId: order[hi] },
          ],
        });
        [order[i], order[hi]] = [order[hi], order[i]];
      }
      ctx.popFrame();
      return i;
    };

    const quickSort = (lo: number, hi: number): void => {
      if (lo >= hi) return;
      ctx.pushFrame("quickSort");
      const p = partition(lo, hi);
      quickSort(lo, p - 1);
      quickSort(p + 1, hi);
      ctx.popFrame();
    };

    quickSort(0, order.length - 1);
  }
}