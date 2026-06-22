import { Entry } from "@algoviz/core/models/Entry";
import { Complexity } from "@algoviz/shared";
import { IAlgorithmDescriptor } from "@algoviz/core/interfaces/IAlgorithmDescriptor";
import { IAlgorithm, AlgorithmRunContext } from "../../IAlgorithm";

export class QueueTraversal implements IAlgorithm {
  readonly descriptor: IAlgorithmDescriptor = {
    name: "QueueTraversal",
    complexity: { time: Complexity.ON, space: Complexity.ON },
    supportedDS: "queue",
    supportsRecursion: false,
  };

  run(initial: Entry<number>[], ctx: AlgorithmRunContext): void {
    ctx.pushFrame("bfsTraversal");
    for (const entry of initial) {
      ctx.emit({ type: "Insert", id: entry.id, value: entry.value }, 10);
    }
    for (const entry of initial) {
      ctx.emit({ type: "Delete", id: entry.id }, 20);
    }
    ctx.popFrame();
  }
}