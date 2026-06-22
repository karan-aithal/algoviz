// import type { ArraySnapshot } from "./ArraySnapshot";
// import type { StackSnapshot } from "./StackSnapshot";
// import type { QueueSnapshot } from "./QueueSnapshot";
// import type { HashMapSnapshot } from "./HashMapSnapshot";
// import type { HashSetSnapshot } from "./HashSetSnapshot";
// import type { Entry } from "../Entry";

import type { Entry } from "../Entry";

export interface ArraySnapshot {
  readonly type: "array";
  readonly version: 1;
  readonly entries: readonly Entry<number>[];
}

export interface StackSnapshot {
  readonly type: "stack";
  readonly version: 1;
  readonly entries: readonly Entry<number>[];
}

export interface QueueSnapshot {
  readonly type: "queue";
  readonly version: 1;
  readonly entries: readonly Entry<number>[];
}

export interface HashMapSnapshot {
  readonly type: "hashmap";
  readonly version: 1;
  readonly entries: readonly Entry<{ key: string; value: number }>[];
}

export interface HashSetSnapshot {
  readonly type: "hashset";
  readonly version: 1;
  readonly entries: readonly Entry<number>[];
}

export type Snapshot =
  | ArraySnapshot
  | StackSnapshot
  | QueueSnapshot
  | HashMapSnapshot
  | HashSetSnapshot;
