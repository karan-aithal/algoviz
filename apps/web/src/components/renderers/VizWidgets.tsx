// Rich viz widgets — data in, DOM out. No algorithm knowledge.
import type { GraphData } from "../../services/trace/graph";
import { BACK_LINKS } from "../../services/trace/types";

const SKY = "#00a5ef";
const ROLE_COLOR: Record<string, string> = {
  left: "#3080ff", slow: "#3080ff",
  right: SKY, fast: SKY,
};
const ACCENT = "#f5a623";

export function FreqCardsWidget({ label, counts, need }: {
  label: string;
  counts: { key: string; value: number }[];
  need?: Record<string, number>;
}) {
  const have = need
    ? Object.keys(need).filter((k) => (counts.find((c) => c.key === k)?.value ?? 0) >= need[k]).length
    : 0;
  const keys = need
    ? Object.keys(need).map((k) => ({ key: k, value: counts.find((c) => c.key === k)?.value ?? 0 }))
    : counts;
  return (
    <div className="viz-freq">
      <div className="viz-widget-header">
        <span className="viz-widget-label">{label}</span>
        {need && (
          <span className={`viz-freq__badge${have >= Object.keys(need).length ? " viz-freq__badge--done" : ""}`}>
            HAVE: {have} / NEED: {Object.keys(need).length}
          </span>
        )}
      </div>
      {keys.length > 0 && (
        <div className="viz-freq__col-header"><span>key</span><span>count</span></div>
      )}
      <div className="viz-freq__rows">
        {keys.length === 0 && <span className="viz-empty">{"{}"}</span>}
        {keys.map(({ key, value }) => {
          const target = need?.[key];
          const satisfied = target !== undefined && value >= target;
          return (
            <div key={key} className={`viz-freq__row${satisfied ? " viz-freq__row--satisfied" : ""}`}>
              <span className="viz-freq__key">{key}</span>
              <span className="viz-freq__count">
                {value}
                {target !== undefined && <span className="viz-freq__need">/{target}</span>}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function SetChipsWidget({ label, items }: {
  label: string;
  items: { key: string; value?: number }[];
}) {
  const hasValues = items.some((i) => i.value !== undefined);
  return (
    <div className="viz-set">
      <div className="viz-widget-header"><span className="viz-widget-label">{label}</span></div>
      {items.length > 0 && hasValues && (
        <div className="viz-set__col-header"><span>key</span><span>value</span></div>
      )}
      <div className="viz-set__rows">
        {items.length === 0 && <span className="viz-empty">{"{}"}</span>}
        {items.map(({ key, value }) => (
          <div key={key} className="viz-set__row">
            <span className="viz-set__key">{key}</span>
            {value !== undefined && (
              <>
                <span className="viz-set__arrow">→</span>
                <span className="viz-set__val">{value}</span>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export interface GraphNode {
  id: string;
  label: string;
  tree: boolean;
  links: [string, string][];
}

const CELL = 76;
const LEVEL = 74;

/** Where each node goes: lists in one row by their given order, trees by level. */
function place(nodes: GraphNode[], tree: boolean) {
  const at = new Map<string, { x: number; y: number }>();
  if (!tree) {
    nodes.forEach((n, i) => at.set(n.id, { x: i, y: 0 }));
    return at;
  }
  const byId = new Map(nodes.map((n) => [n.id, n]));
  let slot = 0;
  const visit = (node: GraphNode, depth: number): number => {
    at.set(node.id, { x: slot, y: depth });
    const xs: number[] = [];
    const links = node.links.filter(([name]) => !BACK_LINKS.has(name));
    const sides = links.some(([name]) => name === "left" || name === "right");
    // a lone child keeps to its side: a missing one still takes room beside it
    const gap = (side: string) => {
      if (!sides || links.some(([name]) => name === side)) return;
      xs.push(slot);
      slot += 0.6;
    };
    gap("left");
    for (const [, to] of links) {
      const child = byId.get(to);
      if (child && !at.has(to)) xs.push(visit(child, depth + 1));
    }
    gap("right");
    const x = xs.length ? (xs[0] + xs[xs.length - 1]) / 2 : slot++;
    at.set(node.id, { x, y: depth });
    return x;
  };
  const children = new Set(nodes.flatMap((n) => n.links.filter(([name]) => !BACK_LINKS.has(name)).map(([, to]) => to)));
  // roots first; whatever is left afterwards only sits in a cycle
  for (const n of [...nodes.filter((n) => !children.has(n.id)), ...nodes]) if (!at.has(n.id)) visit(n, 0);
  return at;
}

/** Linked list or tree nodes with arrows along their pointers. */
export function NodeGraphWidget({ nodes, pointers, tree }: {
  nodes: GraphNode[];
  pointers: Record<string, string[]>;
  tree: boolean;
}) {
  const at = place(nodes, tree);
  // every node as wide as the longest label needs
  const box = Math.max(42, ...nodes.map((n) => n.label.length * 8 + 14));
  const cell = CELL - 42 + box;
  const spots = [...at.values()];
  const width = (Math.max(...spots.map((p) => p.x)) + 1) * cell;
  // room above a list for arrows that skip over nodes, and below every node for its names
  const top = tree ? 24 : 58;
  const height = top + Math.max(...spots.map((p) => p.y)) * LEVEL + 58;
  const xy = (id: string) => {
    const p = at.get(id)!;
    return { x: p.x * cell + cell / 2, y: top + p.y * LEVEL };
  };

  const edges = nodes.flatMap((node) =>
    node.links.flatMap(([name, to]) => {
      if (!at.has(to) || (tree && BACK_LINKS.has(name))) return [];
      const a = xy(node.id);
      const b = xy(to);
      let d: string;
      if (!tree && to !== node.id && Math.abs(b.x - a.x) === cell) {
        // neighbours: a straight arrow, shifted when the two point at each other
        const both = nodes.some((n) => n.id === to && n.links.some(([, back]) => back === node.id));
        const side = Math.sign(b.x - a.x);
        const y = a.y + (both ? side * -5 : 0);
        d = `M ${a.x + side * (box / 2 + 1)} ${y} L ${b.x - side * (box / 2 + 2)} ${y}`;
      } else if (!tree) {
        const lift = 26 + Math.min(24, Math.abs(b.x - a.x) / 12);
        d = `M ${a.x} ${a.y - 17} C ${a.x} ${a.y - 17 - lift}, ${b.x + 8} ${b.y - 17 - lift}, ${b.x + 8} ${b.y - 18}`;
      } else {
        const length = Math.hypot(b.x - a.x, b.y - a.y) || 1;
        const trim = (from: number) => `${a.x + ((b.x - a.x) * from) / length} ${a.y + ((b.y - a.y) * from) / length}`;
        // a wide node is met at its edge
        const edge = box > 42 ? length * Math.min(box / 2 / Math.abs(b.x - a.x), 17 / Math.abs(b.y - a.y)) + 5 : 22;
        d = `M ${trim(edge - 2)} L ${trim(length - edge)}`;
      }
      const letter = name.match(/\[(.+)\]$/)?.[1].slice(0, 8);
      return [
        <path key={`${node.id}-${name}-${to}`} className="viz-nodes__edge" d={d} markerEnd="url(#viz-arrow)" />,
        letter && <text key={`${node.id}-${name}-letter`} className="viz-nodes__names" x={(a.x + b.x) / 2 + 9} y={(a.y + b.y) / 2 + 4}>{letter}</text>,
      ];
    }),
  );

  return (
    <div className="viz-nodes">
      <div className="viz-widget-header"><span className="viz-widget-label">{tree ? "tree" : "linked list"}</span></div>
      <svg width={width} height={height}>
        <ArrowHead />
        {edges}
        {nodes.map((node) => {
          const { x, y } = xy(node.id);
          const names = pointers[node.id];
          const ends = !tree && !node.links.some(([name]) => name === "next");
          return (
            <g key={node.id} className={`viz-nodes__node${names ? " viz-nodes__node--named" : ""}`} style={{ transform: `translate(${x}px, ${y}px)` }}>
              <rect x={-box / 2} y={-17} width={box} height={34} rx={tree ? 17 : 4} />
              <text className="viz-nodes__value" dy="4">{node.label}</text>
              {ends && <text className="viz-nodes__null" x={box / 2 + 7} y={-9}>∅</text>}
              {names && <text className="viz-nodes__names" dy="31">{names.join(", ")}</text>}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

const R = 18;

/** Nodes on a circle, so they stay put while edges and colours change.
 *  ponytail: no force or layered layout; add one if real graphs tangle. */
export function GraphWidget({ name, nodes, edges }: GraphData) {
  const radius = Math.max(70, (nodes.length * 64) / (2 * Math.PI));
  const size = radius * 2 + 104;
  const at = new Map(nodes.map((node, i) => {
    const angle = (2 * Math.PI * i) / nodes.length - Math.PI / 2;
    return [node.id, { x: size / 2 + radius * Math.cos(angle), y: size / 2 + radius * Math.sin(angle) }];
  }));

  return (
    <div className="viz-nodes">
      <div className="viz-widget-header"><span className="viz-widget-label">{name === "graph" ? name : `${name} · graph`}</span></div>
      <svg width={size} height={size}>
        <ArrowHead />
        {edges.map((edge) => {
          const a = at.get(edge.from)!;
          const b = at.get(edge.to)!;
          const length = Math.hypot(b.x - a.x, b.y - a.y) || 1;
          const ux = (b.x - a.x) / length;
          const uy = (b.y - a.y) / length;
          const bend = edge.paired ? 26 : 0;
          const mid = { x: (a.x + b.x) / 2 - uy * bend, y: (a.y + b.y) / 2 + ux * bend };
          const d = edge.from === edge.to
            ? `M ${a.x - 8} ${a.y - R} C ${a.x - 32} ${a.y - 52}, ${a.x + 32} ${a.y - 52}, ${a.x + 9} ${a.y - R - 2}`
            : `M ${a.x + ux * R} ${a.y + uy * R} Q ${mid.x} ${mid.y} ${b.x - ux * (R + 2)} ${b.y - uy * (R + 2)}`;
          return (
            <g key={`${edge.from} ${edge.to} ${edge.weight}`} className={edge.active ? "viz-nodes__link viz-nodes__link--active" : "viz-nodes__link"}>
              <path className="viz-nodes__edge" d={d} markerEnd={edge.both ? undefined : "url(#viz-arrow)"} />
              {edge.weight !== undefined && (
                <text className="viz-nodes__names" x={(a.x + b.x) / 2 - uy * (bend / 2 + 9)} y={(a.y + b.y) / 2 + ux * (bend / 2 + 9) + 4}>{edge.weight}</text>
              )}
            </g>
          );
        })}
        {nodes.map((node) => {
          const { x, y } = at.get(node.id)!;
          const state = `${node.visited ? " viz-nodes__node--visited" : ""}${node.names.length ? " viz-nodes__node--named" : ""}`;
          return (
            <g key={node.id} className={`viz-nodes__node${state}`} style={{ transform: `translate(${x}px, ${y}px)` }}>
              <circle r={R} />
              <text className="viz-nodes__value" dy="4">{node.id}</text>
              {node.note !== undefined && <text className="viz-nodes__names" dy={-R - 6}>d={node.note}</text>}
              {node.names.length > 0 && <text className="viz-nodes__names" dy={R + 14}>{node.names.join(", ")}</text>}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function ArrowHead() {
  return (
    <defs>
      <marker id="viz-arrow" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="11" markerHeight="11" markerUnits="userSpaceOnUse" orient="auto">
        <path d="M 0 0 L 8 4 L 0 8 z" className="viz-nodes__head" />
      </marker>
    </defs>
  );
}

export type ContainerKind ="stack" | "queue" | "deque" | "heap" | "list";

/** Stack, queue, deque or priority_queue, drawn by the order it gives elements out. */
export function ContainerWidget({ label, kind, values }: {
  label: string;
  kind: ContainerKind;
  values: (number | string | boolean)[];
}) {
  // keyed by value, so a pushed element animates in and the others stay put
  const seen = new Map<unknown, number>();
  const chips = values.map((value, i) => {
    const nth = seen.get(value) ?? 0;
    seen.set(value, nth + 1);
    const tags: string[] = [];
    if (kind === "stack" && i === values.length - 1) tags.push("top");
    if (kind === "heap" && i === 0) tags.push("top");
    if (kind === "queue" || kind === "deque" || kind === "list") {
      if (i === 0) tags.push("front");
      if (i === values.length - 1) tags.push("back");
    }
    return (
      <div key={`${value}#${nth}`} className="viz-deque__chip">
        <span className="viz-deque__value">{String(value)}</span>
        {tags.length > 0 && <span className="viz-deque__idx">{tags.join(" · ")}</span>}
      </div>
    );
  });
  // ponytail: heap shown as tree levels without edges; draw them with the node views
  const levels = kind === "heap"
    ? Array.from({ length: Math.ceil(Math.log2(chips.length + 1)) }, (_, d) => chips.slice(2 ** d - 1, 2 ** (d + 1) - 1))
    : [chips];
  return (
    <div className={`viz-deque viz-deque--${kind}`}>
      <div className="viz-widget-header"><span className="viz-widget-label">{label} · {kind}</span></div>
      {chips.length === 0 && <span className="viz-empty">empty</span>}
      {levels.map((level, d) => (
        <div key={d} className="viz-deque__chips">{level}</div>
      ))}
    </div>
  );
}

export function TraceWidget({ label, items }: {
  label: string;
  items: { text: string; emphasis?: boolean }[];
}) {
  return (
    <div className="viz-trace">
      <div className="viz-widget-header"><span className="viz-widget-label">{label}</span></div>
      <div className="viz-trace__items">
        {items.map((it, i) => (
          <span key={i} className={`viz-trace__item${it.emphasis ? " viz-trace__item--emph" : ""}`}>
            {it.text}
          </span>
        ))}
      </div>
    </div>
  );
}

const CHART_W = 400, CHART_H = 200, CHART_PAD = 14, AXIS_Y = CHART_H - 30;

export function ChartWidget({ label, values, pointers, pointerRoles, overlays = [] }: {
  label: string;
  values: number[];
  pointers: { label: string; index: number }[];
  pointerRoles: Record<string, string>;
  overlays?: { kind: "area" | "level"; fromIndex: number; toIndex: number; value: number }[];
}) {
  if (values.length === 0) return null;
  const max = Math.max(...values, 1);
  const bw = (CHART_W - CHART_PAD * 2) / values.length;
  const x = (i: number) => CHART_PAD + i * bw;
  const h = (v: number) => (v / max) * (AXIS_Y - 16);
  const active = new Set(pointers.map((p) => p.index));
  return (
    <div className="viz-chart">
      <div className="viz-widget-header"><span className="viz-widget-label">{label}</span></div>
      <svg viewBox={`0 0 ${CHART_W} ${CHART_H}`} width="100%" className="viz-chart__svg">
        <line x1={CHART_PAD - 2} y1={AXIS_Y} x2={CHART_W - CHART_PAD + 2} y2={AXIS_Y} stroke="#333" strokeWidth="1" />
        {values.map((v, i) => (
          <rect
            key={i}
            x={x(i) + 1} y={AXIS_Y - h(v)} width={bw - 2} height={h(v)} rx="2"
            fill={active.has(i) ? ACCENT : "#1b1b1b"}
            stroke={active.has(i) ? ACCENT : "#262626"}
            strokeWidth="1"
          />
        ))}
        {overlays.map((o, i) =>
          o.kind === "area" ? (
            <rect
              key={`ov-${i}`}
              x={x(o.fromIndex)} y={AXIS_Y - h(o.value)}
              width={x(o.toIndex) + bw - x(o.fromIndex)} height={h(o.value)}
              fill="rgba(48,128,255,0.16)" stroke="rgba(48,128,255,0.3)" strokeWidth="1" rx="2"
            />
          ) : (
            <line
              key={`ov-${i}`}
              x1={CHART_PAD} y1={AXIS_Y - h(o.value)} x2={CHART_W - CHART_PAD} y2={AXIS_Y - h(o.value)}
              stroke="rgba(48,128,255,0.5)" strokeWidth="1" strokeDasharray="4 3"
            />
          )
        )}
        {pointers.map((p) => {
          const cx = x(p.index) + bw / 2;
          const color = ROLE_COLOR[pointerRoles[p.label] ?? ""] ?? ACCENT;
          return (
            <g key={p.label}>
              <line x1={cx} y1={AXIS_Y + 2} x2={cx} y2={AXIS_Y + 8} stroke={color} strokeWidth="1.5" />
              <text x={cx} y={AXIS_Y + 20} textAnchor="middle" fontSize="11" fontFamily="monospace" fill={color}>
                {p.label}
              </text>
              <text x={cx} y={AXIS_Y - h(values[p.index] ?? 0) - 5} textAnchor="middle" fontSize="9" fontFamily="monospace" fill={color}>
                {values[p.index]}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

const BOARD_HL: Record<string, string> = {
  active: "viz-board__cell--ring",
  compare: "viz-board__cell--wash",
  visited: "viz-board__cell--visited",
  sorted: "viz-board__cell--visited",
  swap: "viz-board__cell--error",
  error: "viz-board__cell--error",
};

export function BoardWidget({ label, rows, boxSize, highlights, stepIndex }: {
  label: string;
  rows: number[][];
  boxSize?: number;
  highlights: { targetId: string; kind: string }[];
  stepIndex: number;
}) {
  if (rows.length === 0) return null;
  const cols = rows[0]?.length ?? 0;
  return (
    <div className="viz-board">
      <div className="viz-widget-header"><span className="viz-widget-label">{label}</span></div>
      <div className="viz-board__grid" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
        {rows.map((row, r) =>
          row.map((v, c) => {
            const hl = highlights.find((h) => h.targetId === `${label}_${r}_${c}`);
            const boxEdge =
              boxSize && boxSize > 0
                ? `${c % boxSize === 0 && c !== 0 ? " viz-board__cell--box-left" : ""}${r % boxSize === 0 && r !== 0 ? " viz-board__cell--box-top" : ""}`
                : "";
            return (
              <div key={`${r}_${c}`} className={`viz-board__cell${hl ? ` ${BOARD_HL[hl.kind] ?? ""}` : ""}${boxEdge}`}>
                {v !== 0 && <span>{v}</span>}
                {hl && <span key={stepIndex} className="cell-flash" />}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
