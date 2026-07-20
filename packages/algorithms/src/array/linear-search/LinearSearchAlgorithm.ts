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

  run(initial: Entry<number>[], ctx: AlgorithmRunContext, params?: Readonly<Record<string, number>>): void {
    ctx.pushFrame("linearSearch");
    // Default: search for the minimum value (guarantees a hit, makes the
    // visualization meaningful). A user-supplied target overrides this and
    // may not be present — that's expected, mirrors real linear search.
    const target = params?.target ?? Math.min(...initial.map((e) => e.value));
    ctx.setVar("target", target);
    ctx.setVar("found", -1);

    // Compare each element by VALUE against target (not a precomputed target
    // entry) — a user-supplied target may not be present at all, and the
    // scan still needs to walk (and visualize) every element on a miss.
    for (let i = 0; i < initial.length; i++) {
      ctx.setVar("i", i);
      const match = initial[i].value === target;
      ctx.emit(
        { type: "Compare", aId: initial[i].id, bId: initial[i].id },
        3,
        { message: `nums[${i}] = ${initial[i].value} ${match ? "== target" : "!= target"}` }
      );
      if (match) { ctx.setVar("found", i); break; }
    }
    ctx.popFrame();
  }
}
