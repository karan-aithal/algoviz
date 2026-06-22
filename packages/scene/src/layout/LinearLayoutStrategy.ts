import type { Entry } from "@algoviz/core/models/Entry";

export interface LayoutPosition {
  readonly id: string;
  readonly x: number;
  readonly y: number;
}

export interface ILayoutStrategy {
  layout(entries: readonly Entry<unknown>[]): readonly LayoutPosition[];
}

const BOX_SIZE = 60;
const GAP = 16;
const ORIGIN_Y = 80;

export class LinearLayoutStrategy implements ILayoutStrategy {
  layout(entries: readonly Entry<unknown>[]): readonly LayoutPosition[] {
    return entries.map((e, i) => ({
      id: e.id,
      x: i * (BOX_SIZE + GAP) + GAP,
      y: ORIGIN_Y,
    }));
  }
}