import type { Entry } from "../../models/Entry";
import type { IRuntimeCollection } from "../collections/IRuntimeCollection";
import { ArrayCollection } from "../array/ArrayCollection";
import { StackCollection } from "../stack/StackCollection";
import { QueueCollection } from "../queue/QueueCollection";
import { HashMapCollection } from "../hashmap/HashMapCollection";
import { HashSetCollection } from "../hashset/HashSetCollection";
import type { Snapshot } from "../../models/snapshots/Snapshot";


type DsType = Snapshot["type"];
type CollectionFactory = (initial: Entry<unknown>[]) => IRuntimeCollection;

export class RuntimeFactory {
  private registry = new Map<DsType, CollectionFactory>([
    ["array", (i) => new ArrayCollection(i as Entry<number>[])],
    ["stack", (i) => new StackCollection(i as Entry<number>[])],
    ["queue", (i) => new QueueCollection(i as Entry<number>[])],
    ["hashmap", (i) => new HashMapCollection(i as Entry<{ key: string; value: number }>[])],
    ["hashset", (i) => new HashSetCollection(i as Entry<number>[])],
  ]);

  register(dsType: DsType, factory: CollectionFactory): void {
    this.registry.set(dsType, factory);
  }

  create(dsType: DsType, initial: Entry<unknown>[] = []): IRuntimeCollection {
    const factory = this.registry.get(dsType);
    if (!factory) throw new Error(`RuntimeFactory: no factory for ${dsType}`);
    return factory(initial);
  }
}