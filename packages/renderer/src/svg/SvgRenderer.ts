import { Scene } from "@algoviz/scene";
import { BoxNode, PointerNode } from "@algoviz/scene";
import { IRenderer } from "../IRenderer";
import { renderBox, renderPointerLabel } from "../primitives/svgPrimitives";

export class SvgRenderer implements IRenderer {
  render(scene: Scene): string {
    const boxes = scene.nodes.filter((n): n is BoxNode => n.type === "box");
    const pointers = scene.nodes.filter((n): n is PointerNode => n.type === "pointerLabel");
    const boxMap = new Map(boxes.map((b) => [b.id, b]));

    const boxSvg = boxes.map(renderBox).join("\n");
    const pointerSvg = pointers
      .map((p) => {
        const target = boxMap.get(p.targetId);
        if (!target) return "";
        return renderPointerLabel(p, target.x + target.width / 2, target.y);
      })
      .join("\n");

    const width = Math.max(...boxes.map((b) => b.x + b.width), 200) + 16;

    return `<svg viewBox="0 0 ${width} 200" xmlns="http://www.w3.org/2000/svg">
      ${boxSvg}
      ${pointerSvg}
    </svg>`;
  }
}