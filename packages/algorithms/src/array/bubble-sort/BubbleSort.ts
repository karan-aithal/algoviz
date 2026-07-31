import type { Entry } from "@algoviz/core/src/models/Entry";
import { Complexity } from "@algoviz/shared";
import type { IAlgorithmDescriptor } from "@algoviz/core/interfaces/IAlgorithmDescriptor";
import type { IAlgorithm, AlgorithmRunContext } from "../../IAlgorithm";

export class BubbleSort implements IAlgorithm {
  readonly descriptor: IAlgorithmDescriptor = {
    name: "BubbleSort",
    complexity: { time: Complexity.ON2, space: Complexity.O1 },
    supportedDS: "array",
    supportsRecursion: false,
  };

  run(initial: Entry<number>[], ctx: AlgorithmRunContext): void {
    ctx.pushFrame("bubbleSort");
    const n = initial.length;
    // values tracked by id only — algorithm never mutates array directly,
    // it reasons over a local mirrored order to decide which ops to emit.
    let order = initial.map((e) => e.id);
    const valueOf = new Map(initial.map((e) => [e.id, e.value]));

    for (let i = 0; i < n - 1; i++) {
      ctx.setVar("i", i);
      for (let j = 0; j < n - i - 1; j++) {
        ctx.setVar("j", j);
        const aId = order[j];
        const bId = order[j + 1];
        const pointers = [
          { label: "j", targetId: aId },
          { label: "j+1", targetId: bId },
        ];
        ctx.emit({ type: "Compare", aId, bId }, 5, { pointers });
        if ((valueOf.get(aId) ?? 0) > (valueOf.get(bId) ?? 0)) {
          ctx.emit({ type: "Swap", aId, bId }, 9, { pointers });
          [order[j], order[j + 1]] = [order[j + 1], order[j]];
        }
      }
    }
    ctx.popFrame();
  }
}