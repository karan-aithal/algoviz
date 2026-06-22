import type { Id } from "@algoviz/shared";

export interface Entry<T> {
  readonly id: Id;
  readonly value: T;
}