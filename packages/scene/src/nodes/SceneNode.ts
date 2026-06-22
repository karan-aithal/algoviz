import type { HighlightKind } from "@algoviz/core/models/Highlight";

export interface BoxNode {
  readonly type: "box";
  readonly id: string;
  readonly label: string;
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly highlight?: HighlightKind;
}

export interface ArrowNode {
  readonly type: "arrow";
  readonly id: string;
  readonly fromId: string;
  readonly toId: string;
  readonly label?: string;
}

export interface PointerNode {
  readonly type: "pointerLabel";
  readonly id: string;
  readonly targetId: string;
  readonly label: string;
}

export type SceneNode = BoxNode | ArrowNode | PointerNode;