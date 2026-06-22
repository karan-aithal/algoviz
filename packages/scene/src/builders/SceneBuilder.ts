import type { Step } from "@algoviz/core/models/Step";
import type { Snapshot } from "@algoviz/core/models/snapshots/Snapshot";
import type { Entry } from "@algoviz/core/models/Entry";
import type { HighlightKind } from "@algoviz/core/models/Highlight";
import type { SceneNode, BoxNode, PointerNode } from "../nodes/SceneNode";
import type { Scene } from "../models/Scene";
import type { ILayoutStrategy } from "../layout/LinearLayoutStrategy";
import { LinearLayoutStrategy } from "../layout/LinearLayoutStrategy";

const BOX_SIZE = 60;

function entriesOf(snapshot: Snapshot): readonly Entry<unknown>[] {
  return snapshot.entries as readonly Entry<unknown>[];
}

function labelOf(value: unknown): string {
  if (typeof value === "object" && value !== null && "key" in (value as object)) {
    const v = value as { key: string; value: number };
    return `${v.key}:${v.value}`;
  }
  return String(value);
}

export class SceneBuilder {
  private readonly layout: ILayoutStrategy;

  constructor(layout: ILayoutStrategy = new LinearLayoutStrategy()) {
    this.layout = layout;
  }

  build(step: Step, isFinalStep?: boolean): Scene {
    const entries = entriesOf(step.dsSnapshot);
    const positions = this.layout.layout(entries);
    const posMap = new Map(positions.map((p) => [p.id, p]));
    const highlightMap = new Map(step.highlight.map((h) => [h.targetId, h.kind]));

    const boxes: BoxNode[] = entries.map((e) => {
      const pos = posMap.get(e.id)!;
      return {
        type: "box",
        id: e.id,
        label: labelOf(e.value),
        x: pos.x,
        y: pos.y,
        width: BOX_SIZE,
        height: BOX_SIZE,
        highlight: highlightMap.get(e.id) as HighlightKind | undefined,
      };
    });

    const pointers: PointerNode[] = step.pointers.map((p, i) => ({
      type: "pointerLabel",
      id: `ptr_${p.targetId}_${i}`,
      targetId: p.targetId,
      label: p.label,
    }));

    // ---- NEW: add a final‑step indicator node if requested ----
    const finalStepNode: SceneNode[] = isFinalStep
      ? [
        {
          type: "text",
          id: "final-step",
          x: 0,
          y: -20,
          text: "✔ Finished",
          // you can add styling fields if your renderer supports them
        } as any,
      ] : [];

    const nodes: SceneNode[] = [...boxes, ...pointers, ...finalStepNode];

    return { nodes, message: step.message };
  }
}