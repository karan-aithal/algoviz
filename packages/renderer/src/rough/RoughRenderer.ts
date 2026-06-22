import rough from "roughjs";
import type { Scene } from "@algoviz/scene/models/Scene";
import type { BoxNode, PointerNode } from "@algoviz/scene/nodes/SceneNode";
import { HIGHLIGHT_COLORS, DEFAULT_BOX_COLOR, DEFAULT_STROKE_COLOR } from "@algoviz/scene/styles/tokens";
import type { IRenderer } from "../IRenderer";

const SVG_NS = "http://www.w3.org/2000/svg";

// Renders Scene only — no knowledge of algorithms/snapshots, per renderer contract.
export class RoughRenderer implements IRenderer {
  render(scene: Scene): string {
    const doc = typeof document !== "undefined" ? document : null;
    if (!doc) {
      // SSR/headless fallback: rough.js needs a DOM SVG element to draw into.
      return `<svg xmlns="${SVG_NS}"></svg>`;
    }

    const boxes = scene.nodes.filter((n): n is BoxNode => n.type === "box");
    const pointers = scene.nodes.filter((n): n is PointerNode => n.type === "pointerLabel");
    const boxMap = new Map(boxes.map((b) => [b.id, b]));

    const width = Math.max(...boxes.map((b) => b.x + b.width), 200) + 16;
    const height = 220;

    const svgEl = doc.createElementNS(SVG_NS, "svg");
    svgEl.setAttribute("viewBox", `0 0 ${width} ${height}`);
    svgEl.setAttribute("xmlns", SVG_NS);

    const rc = rough.svg(svgEl as unknown as SVGSVGElement);

    for (const box of boxes) {
      const fill = box.highlight ? HIGHLIGHT_COLORS[box.highlight] : DEFAULT_BOX_COLOR;
      const rect = rc.rectangle(box.x, box.y, box.width, box.height, {
        fill,
        fillStyle: "hachure",
        stroke: DEFAULT_STROKE_COLOR,
        strokeWidth: 2,
        roughness: 1.8,
      });
      svgEl.appendChild(rect);

      const text = doc.createElementNS(SVG_NS, "text");
      text.setAttribute("x", String(box.x + box.width / 2));
      text.setAttribute("y", String(box.y + box.height / 2 + 5));
      text.setAttribute("text-anchor", "middle");
      text.setAttribute("font-family", "Excalifont, 'Comic Sans MS', cursive");
      text.setAttribute("font-size", "18");
      text.textContent = box.label;
      svgEl.appendChild(text);
    }

    for (const pointer of pointers) {
      const target = boxMap.get(pointer.targetId);
      if (!target) continue;
      this.drawHandDrawnPointer(rc, svgEl, doc, target, pointer.label);
    }

    return svgEl.outerHTML;
  }

  private drawHandDrawnPointer(rc: any, svgEl: SVGElement, doc: Document, target: BoxNode, label: string): void {
    const tipX = target.x + target.width / 2;
    const tipY = target.y - 6;
    const tailX = tipX;
    const tailY = tipY - 28;

    const line = rc.line(tailX, tailY, tipX, tipY, {
      stroke: DEFAULT_STROKE_COLOR,
      strokeWidth: 2,
      roughness: 1.5,
    });
    svgEl.appendChild(line);

    // simple arrowhead via two short rough lines
    const head1 = rc.line(tipX, tipY, tipX - 5, tipY - 8, { stroke: DEFAULT_STROKE_COLOR, roughness: 1.5 });
    const head2 = rc.line(tipX, tipY, tipX + 5, tipY - 8, { stroke: DEFAULT_STROKE_COLOR, roughness: 1.5 });
    svgEl.appendChild(head1);
    svgEl.appendChild(head2);

    const text = doc.createElementNS(SVG_NS, "text");
    text.setAttribute("x", String(tailX));
    text.setAttribute("y", String(tailY - 6));
    text.setAttribute("text-anchor", "middle");
    text.setAttribute("font-family", "Excalifont, 'Comic Sans MS', cursive");
    text.setAttribute("font-size", "13");
    text.textContent = label;
    svgEl.appendChild(text);
  }
}