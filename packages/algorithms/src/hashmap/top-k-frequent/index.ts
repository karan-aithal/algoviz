import type { Entry } from "@algoviz/core/src/models/Entry";
import { Complexity } from "@algoviz/shared";
import type { IAlgorithmDescriptor } from "@algoviz/core/interfaces/IAlgorithmDescriptor";
import type { IAlgorithm, AlgorithmRunContext } from "../../IAlgorithm";

export class TopKFrequent implements IAlgorithm {
  readonly descriptor: IAlgorithmDescriptor = {
    name: "TopKFrequent",
    complexity: { time: Complexity.ON, space: Complexity.ON },
    supportedDS: "hashmap",
    supportsRecursion: false,
  };

  run(initial: Entry<number>[], ctx: AlgorithmRunContext): void {
    ctx.pushFrame("topKFrequent");
    const counts = new Map<number, number>();
    for (const { value } of initial) {
      const next = (counts.get(value) ?? 0) + 1;
      counts.set(value, next);
      const bucketId = `freq_${value}`;
      ctx.emit(
        { type: "Insert", id: bucketId, value: { key: String(value), value: next } },
        6,
        { message: `count[${value}] = ${next}` }
      );
    }
    const k = Math.min(2, counts.size);
    const top = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, k).map(([v]) => v);
    ctx.setVar("k", k);
    ctx.setVar("topK", top.join(", "));
    ctx.popFrame();
  }
}
