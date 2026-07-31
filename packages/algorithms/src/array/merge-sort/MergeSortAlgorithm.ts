import type { Entry } from "@algoviz/core/models/Entry";
import { Complexity } from "@algoviz/shared";
import type { IAlgorithmDescriptor } from "@algoviz/core/interfaces/IAlgorithmDescriptor";
import type { IAlgorithm, AlgorithmRunContext } from "../../IAlgorithm";

export class MergeSort implements IAlgorithm {
  readonly descriptor: IAlgorithmDescriptor = {
    name: "MergeSort",
    complexity: { time: Complexity.ONLogN, space: Complexity.ON },
    supportedDS: "array",
    supportsRecursion: true,
  };

  run(initial: Entry<number>[], ctx: AlgorithmRunContext): void {
    const order = initial.map((e) => e.id);
    const valueOf = new Map(initial.map((e) => [e.id, e.value]));

    // In-place merge using rotation (compare + swap chain)
    const mergeInPlace = (lo: number, mid: number, hi: number): void => {
      let i = lo;
      let j = mid + 1;
      ctx.setVar("i", i);
      ctx.setVar("j", j);
      while (i <= mid && j <= hi) {
        ctx.emit({ type: "Compare", aId: order[i], bId: order[j] }, 4);
        if ((valueOf.get(order[i]) ?? 0) <= (valueOf.get(order[j]) ?? 0)) {
          i++;
          ctx.setVar("i", i);
        } else {
          // Rotate: bring order[j] to position i by shifting right
          const val = order[j];
          const valN = valueOf.get(val) ?? 0;
          for (let k = j; k > i; k--) {
            ctx.emit({ type: "Swap", aId: order[k], bId: order[k - 1] }, 8, {
              pointers: [
                { label: "k", targetId: order[k] },
                { label: "k-1", targetId: order[k - 1] },
              ],
            });
            [order[k], order[k - 1]] = [order[k - 1], order[k]];
          }
          order[i] = val;
          valueOf.set(val, valN);
          i++;
          mid++;
          j++;
          ctx.setVar("i", i);
          ctx.setVar("j", j);
        }
      }
    };

    const mergeSort = (lo: number, hi: number): void => {
      if (lo >= hi) return;
      ctx.pushFrame("mergeSort");
      const mid = Math.floor((lo + hi) / 2);
      ctx.setVar("lo", lo);
      ctx.setVar("hi", hi);
      ctx.setVar("mid", mid);
      mergeSort(lo, mid);
      mergeSort(mid + 1, hi);
      mergeInPlace(lo, mid, hi);
      ctx.popFrame();
    };

    mergeSort(0, order.length - 1);
  }
}
