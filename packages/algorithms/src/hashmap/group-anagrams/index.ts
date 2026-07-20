import type { Entry } from "@algoviz/core/src/models/Entry";
import { Complexity } from "@algoviz/shared";
import type { IAlgorithmDescriptor } from "@algoviz/core/interfaces/IAlgorithmDescriptor";
import type { IAlgorithm, AlgorithmRunContext } from "../../IAlgorithm";

// Numeric adaptation: inputs are numbers, not strings, so there is no real anagram signature
// to group by. This groups by `value % 10` as a stand-in "bucket key" — NOT anagram grouping.
export class GroupAnagrams implements IAlgorithm {
  readonly descriptor: IAlgorithmDescriptor = {
    name: "GroupAnagrams",
    complexity: { time: Complexity.ON, space: Complexity.ON },
    supportedDS: "hashmap",
    supportsRecursion: false,
  };

  run(initial: Entry<number>[], ctx: AlgorithmRunContext): void {
    ctx.pushFrame("groupAnagrams");
    const counts = new Map<number, number>();
    for (const { value } of initial) {
      const bucket = ((value % 10) + 10) % 10; // normalize negative values
      const next = (counts.get(bucket) ?? 0) + 1;
      counts.set(bucket, next);
      ctx.setVar("value", value);
      ctx.setVar("bucket", bucket);
      ctx.setVar("groups", counts.size);
      const bucketId = `bucket_${bucket}`;
      ctx.emit(
        { type: "Insert", id: bucketId, value: { key: String(bucket), value: next } },
        6,
        { message: `bucket[${bucket}] += ${value} (size ${next})` }
      );
    }
    ctx.setVar("groups", counts.size);
    ctx.popFrame();
  }
}
