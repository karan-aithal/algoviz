import { BoxNode, PointerNode } from "@algoviz/scene";
import { HIGHLIGHT_COLORS, DEFAULT_BOX_COLOR, DEFAULT_STROKE_COLOR } from "@algoviz/scene";

export function renderBox(node: BoxNode): string {
  const fill = node.highlight ? HIGHLIGHT_COLORS[node.highlight] : DEFAULT_BOX_COLOR;
  return `
    <g data-node-id="${node.id}">
      <rect x="${node.x}" y="${node.y}" width="${node.width}" height="${node.height}"
        fill="${fill}" stroke="${DEFAULT_STROKE_COLOR}" stroke-width="2" rx="6" />
      <text x="${node.x + node.width / 2}" y="${node.y + node.height / 2 + 5}"
        text-anchor="middle" font-size="16">${node.label}</text>
    </g>`;
}

export function renderPointerLabel(node: PointerNode, targetX: number, targetY: number): string {
  return `
    <g data-node-id="${node.id}">
      <text x="${targetX}" y="${targetY - 10}" text-anchor="middle" font-size="12">${node.label}</text>
    </g>`;
}