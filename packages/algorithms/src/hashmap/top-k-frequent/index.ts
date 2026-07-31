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

  run(initial: Entry<number>[], ctx: AlgorithmRunContext, params?: Readonly<Record<string, number>>): void {
    ctx.pushFrame("topKFrequent");
    const counts = new Map<number, number>();
    for (const { value } of initial) {
      const next = (counts.get(value) ?? 0) + 1;
      counts.set(value, next);
      ctx.setVar("value", value);
      ctx.setVar("next", next);
      const bucketId = `freq_${value}`;
      ctx.emit(
        { type: "Insert", id: bucketId, value: { key: String(value), value: next } },
        6,
        { message: `count[${value}] = ${next}` }
      );
    }
    // Deterministic default: top-2. A user-supplied k overrides this, clamped
    // to a valid range so it never asks for more/fewer than exist.
    const requestedK = params?.k ?? 2;
    const k = Math.max(0, Math.min(requestedK, counts.size));
    const top = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, k).map(([v]) => v);
    ctx.setVar("k", k);
    ctx.setVar("__topK__", top.join(", "));
    ctx.popFrame();
  }
}
