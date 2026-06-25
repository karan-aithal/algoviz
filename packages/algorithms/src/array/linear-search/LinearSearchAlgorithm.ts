import type { Entry } from "@algoviz/core/models/Entry";
import { Complexity } from "@algoviz/shared";
import type { IAlgorithmDescriptor } from "@algoviz/core/interfaces/IAlgorithmDescriptor";
import type { IAlgorithm, AlgorithmRunContext } from "../../IAlgorithm";

export class LinearSearch implements IAlgorithm {
  readonly descriptor: IAlgorithmDescriptor = {
    name: "LinearSearch",
    complexity: { time: Complexity.ON, space: Complexity.O1 },
    supportedDS: "array",
    supportsRecursion: false,
  };

  run(initial: Entry<number>[], ctx: AlgorithmRunContext): void {
    ctx.pushFrame("linearSearch");
    // Search for the minimum value by default (makes visualization meaningful)
    const target = Math.min(...initial.map((e) => e.value));
    ctx.setVar("target", target);
    const targetEntry = initial.find((e) => e.value === target)!;

    for (let i = 0; i < initial.length; i++) {
      ctx.setVar("i", i);
      ctx.emit({ type: "Compare", aId: initial[i].id, bId: targetEntry.id }, 3);
      if (initial[i].id === targetEntry.id) {
        ctx.setVar("found", i);
        break;
      }
    }
    ctx.popFrame();
  }
}
