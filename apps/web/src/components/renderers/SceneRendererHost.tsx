import { Fragment, useEffect, useRef, useState, useCallback, useMemo } from "react";
import { usePlaybackStore } from "../../store/usePlaybackStore";
import { useFlip } from "../../hooks/useFlip";
import type { WidgetHint } from "@algoviz/core/models/VizHints";
import { FreqCardsWidget, SetChipsWidget, ContainerWidget, NodeGraphWidget, GraphWidget,TraceWidget, ChartWidget, BoardWidget, type ContainerKind, type GraphNode } from "./VizWidgets";
import type { GraphData } from "../../services/trace/graph";
import "../../styles/SceneRendererHost.scss";

// ── Types ──────────────────────────────────────────────────────────────────

interface ArrayEntry  { id: string; value: number }
interface HashMapPair { key: number | string; value: number }

const HIGHLIGHT_CLASS: Record<string, string> = {
  compare: "scene-host__bar--compare",
  swap:    "scene-host__bar--swap",
  sorted:  "scene-host__bar--sorted",
  active:  "scene-host__bar--active",
  error:   "scene-host__bar--error",
};

const ROLE_CLASS: Record<string, string> = {
  left: "scene-host__ptr-chip--blue",
  slow: "scene-host__ptr-chip--blue",
  right: "scene-host__ptr-chip--sky",
  fast: "scene-host__ptr-chip--sky",
  i: "scene-host__ptr-chip--accent",
  j: "scene-host__ptr-chip--accent",
  k: "scene-host__ptr-chip--accent",
  mid: "scene-host__ptr-chip--accent",
};

/** Fitting never zooms out further than this, so text stays readable. */
const MIN_FIT = 0.5;

const isIndexLabel = (label: string) => /^\[\d+\]$/.test(label);

/** Pixels a cell needs so its longest word, such as 1000000000, stays inside; text with spaces wraps after 16 letters. */
const cellWidth = (values: unknown[]) =>
  18 + 7.5 * Math.max(0, ...values.map(String).map((v) => Math.max(Math.min(16, v.length), ...v.split(/\s+/).map((w) => Math.min(22, w.length)))));

// ── Array renderer ─────────────────────────────────────────────────────────

function ArrayWidget({
  label, entries, highlights, pointers = [], headerText, region, pointerRoles = {}, stepIndex,
}: {
  label: string;
  entries: ArrayEntry[];
  highlights: { targetId: string; kind: string }[];
  pointers?: { label: string; targetId: string }[];
  headerText?: string;
  region?: { fromIndex: number; toIndex: number; dimOutside: boolean };
  pointerRoles?: Record<string, string>;
  stepIndex: number;
}) {
  const from = region ? Math.max(0, Math.min(region.fromIndex, entries.length - 1)) : -1;
  const to   = region ? Math.max(0, Math.min(region.toIndex,   entries.length - 1)) : -1;
  // every cell keeps room for the tallest stack of pointers, so rows stay level
  const stack = Math.max(0, ...pointers.map((p) => pointers.filter((q) => q.targetId === p.targetId).length));
  const cellsRef = useRef<HTMLDivElement>(null);
  useFlip(cellsRef, stepIndex);
  return (
    <div
      className="scene-host__array-widget"
      style={{ "--array-cell": `${Math.max(40, cellWidth(entries.map((e) => e.value)))}px`, "--array-chips": stack } as React.CSSProperties}
    >
      <div className="scene-host__array-label">
        {headerText ?? label.toUpperCase()}
      </div>
      <div className="scene-host__array-grid">
        {entries.length === 0 ? (
          <div className="scene-host__array-empty">empty</div>
        ) : (
          <>
            {/* One column per cell, so a long array wraps with its pointers and indices */}
            <div className="scene-host__array-cells" ref={cellsRef}>
              {entries.map((entry, idx) => {
                const highlight = highlights.find((h) => h.targetId === entry.id);
                const hClass = highlight ? (HIGHLIGHT_CLASS[highlight.kind] ?? "") : "";
                const inWindow = region ? idx >= from && idx <= to : true;
                const winClass = region
                  ? inWindow
                    ? " scene-host__array-cell--in-window"
                    : region.dimOutside ? " scene-host__array-cell--dimmed" : ""
                  : "";
                return (
                  <div key={entry.id} className="scene-host__array-column">
                    {stack > 0 && (
                      <div className="scene-host__array-chip-slot">
                        {pointers
                          .filter((p) => p.targetId === entry.id)
                          // Index chips ([n]) render last so they sit at the bottom of the
                          // stack, always on the same level whether or not i/j chips exist.
                          .sort((a, b) => (isIndexLabel(a.label) ? 1 : 0) - (isIndexLabel(b.label) ? 1 : 0))
                          .map((ptr) => (
                            <span
                              key={ptr.label}
                              data-flip-id={ptr.label}
                              className={`scene-host__ptr-chip ${ROLE_CLASS[pointerRoles[ptr.label] ?? ""] ?? "scene-host__ptr-chip--accent"}`}
                            >
                              {ptr.label.replace(/^\[(\d+)\]$/, "$1")}
                            </span>
                          ))}
                      </div>
                    )}
                    <div
                      data-flip-id={`cell ${entry.id}`}
                      className={`scene-host__array-cell${hClass ? ` ${hClass}` : ""}${winClass}`}
                    >
                      <span className="scene-host__array-value">{entry.value}</span>
                      {highlight && <span key={stepIndex} className="cell-flash" />}
                    </div>
                    <div className="scene-host__array-index"><span>{idx}</span></div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ── HashMap renderer ──────────────────────────────────────────────────────

/** Boundary vars a spiral/shrinking-walls traversal keeps, in the orders people write them */
const WALL_QUADS: [string, string, string, string][] = [
  ["top", "bottom", "left", "right"],
  ["t", "b", "l", "r"],
  ["rowStart", "rowEnd", "colStart", "colEnd"],
  ["startRow", "endRow", "startCol", "endCol"],
  ["rowBegin", "rowEnd", "colBegin", "colEnd"],
  ["up", "down", "left", "right"],
];

interface Walls { top: number; bottom: number; left: number; right: number }

/** Finds a live boundary quad in the step's scalars. Returns null when the code has none. */
function detectWalls(variables: Record<string, unknown>): Walls | null {
  for (const [t, b, l, r] of WALL_QUADS) {
    const vals = [variables[t], variables[b], variables[l], variables[r]];
    if (vals.every((v) => typeof v === "number")) {
      const [top, bottom, left, right] = vals as number[];
      return { top, bottom, left, right };
    }
  }
  return null;
}

/** Cells shrink as the grid widens so a wide dp table still fits before scrolling */
function cellSize(cols: number): number {
  if (cols > 40) return 20;
  if (cols > 20) return 26;
  if (cols > 12) return 32;
  return 40;
}

function MatrixWidget({
  label, rows, highlights = [], walls = null, trail = null, stepIndex,
}: {
  label: string;
  rows: number[][];
  highlights?: { targetId: string; kind: string }[];
  walls?: Walls | null;
  trail?: Map<string, number> | null;
  stepIndex: number;
}) {
  const cols = rows.reduce((m, row) => Math.max(m, row.length), 0);
  const size = cellSize(cols);

  // `left`/`right` are also sliding-window pointer names — only trust a quad that
  // actually lands inside this matrix.
  const inBounds = walls
    && walls.top >= 0 && walls.bottom < rows.length && walls.top <= walls.bottom + 1
    && walls.left >= 0 && walls.right < cols && walls.left <= walls.right + 1;
  const bounds = inBounds ? walls : null;

  // Crosshair: the row and column of every highlighted cell get a faint wash
  const litRows = new Set<number>();
  const litCols = new Set<number>();
  for (const h of highlights) {
    const m = h.targetId.match(/^(.+)_(\d+)_(\d+)$/);
    if (m && m[1] === label) { litRows.add(+m[2]); litCols.add(+m[3]); }
  }

  // A long table that is mostly unused, such as a trie's, ends in equal rows: one of them is enough
  let shown = rows.length;
  if (shown > 12 && !bounds) {
    const used = Math.max(0, ...litRows, ...[...(trail?.keys() ?? [])].map((id) => (id.startsWith(`${label}_`) ? +id.split("_").at(-2)! : 0)));
    const last = JSON.stringify(rows[shown - 1]);
    while (shown > used + 2 && JSON.stringify(rows[shown - 2]) === last) shown--;
  }

  const cssVars = { "--matrix-cell": `${size}px` } as React.CSSProperties;

  return (
    <div className="scene-host__matrix-widget">
      <div className="scene-host__array-label">{label.toUpperCase()}</div>
      {rows.length === 0 ? (
        <div className="scene-host__array-empty">empty</div>
      ) : (
        <div
          className="scene-host__matrix-grid"
          style={{
            ...cssVars,
            // Index gutters are one cell wide/tall, so an n×n matrix of short values renders square
            gridTemplateColumns: `var(--matrix-cell) repeat(${cols}, ${Math.max(size, cellWidth(rows.flat()))}px)`,
            gridTemplateRows: `repeat(${shown + 1}, var(--matrix-cell))`,
          }}
        >
            {/* Column index header */}
            <div className="scene-host__matrix-corner" />
            {Array.from({ length: cols }, (_, c) => (
              <div
                key={`ch${c}`}
                className={`scene-host__matrix-idx${litCols.has(c) ? " scene-host__matrix-idx--lit" : ""}`}
              >
                {c}
              </div>
            ))}

            {rows.slice(0, shown).map((row, r) => (
              <Fragment key={`r${r}`}>
                <div
                  className={`scene-host__matrix-idx${litRows.has(r) ? " scene-host__matrix-idx--lit" : ""}`}
                >
                  {r}
                </div>
                {Array.from({ length: cols }, (_, c) => {
                  const entryId = `${label}_${r}_${c}`;
                  const hl = highlights.find((h) => h.targetId === entryId);
                  const order = trail?.get(entryId);
                  const cls = ["scene-host__matrix-cell"];
                  if (hl) cls.push(HIGHLIGHT_CLASS[hl.kind] ?? "scene-host__bar--active");
                  else if (litRows.has(r) || litCols.has(c)) cls.push("scene-host__matrix-cell--cross");
                  if (order !== undefined && !hl) cls.push("scene-host__matrix-cell--trail");
                  if (bounds) {
                    const insideRows = r >= bounds.top && r <= bounds.bottom;
                    const insideCols = c >= bounds.left && c <= bounds.right;
                    if (!insideRows || !insideCols) cls.push("scene-host__matrix-cell--outside");
                    if (insideCols && r === bounds.top)    cls.push("scene-host__matrix-cell--wall-top");
                    if (insideCols && r === bounds.bottom) cls.push("scene-host__matrix-cell--wall-bottom");
                    if (insideRows && c === bounds.left)   cls.push("scene-host__matrix-cell--wall-left");
                    if (insideRows && c === bounds.right)  cls.push("scene-host__matrix-cell--wall-right");
                  }
                  return (
                    <div key={`c${c}`} className={cls.join(" ")}>
                      <span className="scene-host__array-value">{row[c] ?? ""}</span>
                      {order !== undefined && (
                        <span className="scene-host__matrix-order">{order}</span>
                      )}
                      {hl && <span key={stepIndex} className="cell-flash" />}
                    </div>
                  );
                })}
              </Fragment>
            ))}
        </div>
      )}
      {shown < rows.length && <div className="scene-host__matrix-idx">+ {rows.length - shown} equal rows</div>}
    </div>
  );
}

function StringWidget({ label, text, marks }: { label: string; text: string; marks?: Map<number, string> }) {
  return (
    <div className="scene-host__string-widget">
      <span className="scene-host__string-label">{label.toUpperCase()}</span>
      <div className="scene-host__string-chars">
        {text.length === 0 ? (
          <span className="scene-host__array-empty">empty</span>
        ) : (
          [...text].map((ch, i) => (
            <div key={i} className={`scene-host__string-char${marks?.has(i) ? " scene-host__string-char--marked" : ""}`}>
              {ch}
              {marks?.has(i) && <span className="scene-host__string-mark">{marks.get(i)}</span>}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function HashMapWidget({ label, pairs }: { label: string; pairs: HashMapPair[] }) {
  return (
    <div className="scene-host__widget scene-host__widget--map">
      <div className="scene-host__widget-label">{label}</div>
      <div className="scene-host__map-grid">
        <div className="scene-host__map-header">
          <span>key</span><span>→</span><span>value</span>
        </div>
        {pairs.length === 0 && <div className="scene-host__map-empty">empty</div>}
        {pairs.map(({ key, value }) => (
          <div key={key} className="scene-host__map-row">
            <span className="scene-host__map-key">{key}</span>
            <span className="scene-host__map-arrow">→</span>
            <span className="scene-host__map-val">{value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Canvas controls ───────────────────────────────────────────────────────

// ── Call tree types ───────────────────────────────────────────────────────

interface CallTreeNodeData {
  id:        string;
  label:     string;
  parentId:  string | null;
  depth:     number;
  done:      boolean;
  returnVal?: number;
}

// ── Recursion tree renderer ───────────────────────────────────────────────

const TREE_NODE_R   = 26;
const TREE_H_GAP    = 90;
const TREE_V_GAP    = 80;
const TREE_PAD      = 36;

function RecursionTreeWidget({
  nodes, activePath,
}: {
  nodes:      CallTreeNodeData[];
  activePath: string[];
}) {
  if (nodes.length === 0) return null;

  // Group by depth
  const byDepth: CallTreeNodeData[][] = [];
  for (const n of nodes) {
    while (byDepth.length <= n.depth) byDepth.push([]);
    byDepth[n.depth].push(n);
  }

  const maxPerRow = Math.max(...byDepth.map(r => r.length));
  const svgWidth  = Math.max(180, maxPerRow * TREE_H_GAP + TREE_PAD * 2);
  const svgHeight = byDepth.length * TREE_V_GAP + TREE_PAD * 2;

  // Compute x,y for each node by level
  const pos = new Map<string, { x: number; y: number }>();
  for (let d = 0; d < byDepth.length; d++) {
    const row      = byDepth[d];
    const rowWidth = row.length * TREE_H_GAP;
    const startX   = (svgWidth - rowWidth) / 2 + TREE_H_GAP / 2;
    row.forEach((n, i) => {
      pos.set(n.id, { x: startX + i * TREE_H_GAP, y: TREE_PAD + d * TREE_V_GAP });
    });
  }

  const activeSet = new Set(activePath);
  const currentId = activePath[activePath.length - 1] ?? null;

  return (
    <div className="scene-host__recursion-tree">
      <div className="scene-host__array-label">RECURSION TREE</div>
      <svg
        width={svgWidth}
        height={svgHeight}
        className="scene-host__recursion-tree-svg"
        style={{ overflow: "visible" }}
      >
        {/* Edges */}
        {nodes.map(n => {
          if (!n.parentId) return null;
          const p = pos.get(n.parentId);
          const c = pos.get(n.id);
          if (!p || !c) return null;
          const onPath = activeSet.has(n.id) && activeSet.has(n.parentId);
          return (
            <line
              key={`edge-${n.id}`}
              x1={p.x} y1={p.y + TREE_NODE_R}
              x2={c.x} y2={c.y - TREE_NODE_R}
              className={`scene-host__tree-edge${onPath ? " active" : ""}`}
            />
          );
        })}
        {/* Nodes */}
        {nodes.map(n => {
          const p = pos.get(n.id);
          if (!p) return null;
          const isCurrent = n.id === currentId;
          const isOnPath  = activeSet.has(n.id);
          const cls = isCurrent ? "current" : isOnPath ? "on-path" : n.done ? "done" : "";
          return (
            <g key={n.id} className={`scene-host__tree-node${cls ? ` ${cls}` : ""}`}>
              <circle cx={p.x} cy={p.y} r={TREE_NODE_R} />
              <text x={p.x} y={p.y} textAnchor="middle" dominantBaseline="middle">
                {n.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function CanvasControls({
  onZoomIn, onZoomOut, onRecenter,
}: {
  onZoomIn(): void; onZoomOut(): void; onRecenter(): void;
}) {
  return (
    <div className="scene-host__canvas-controls">
      <button className="scene-host__canvas-btn" onClick={onZoomIn}  title="Zoom in">
        <span className="material-symbols-outlined">add</span>
      </button>
      <button className="scene-host__canvas-btn" onClick={onZoomOut} title="Zoom out">
        <span className="material-symbols-outlined">remove</span>
      </button>
      <button className="scene-host__canvas-btn" onClick={onRecenter} title="Re-center">
        <span className="material-symbols-outlined">center_focus_strong</span>
      </button>
    </div>
  );
}

// ── Main component ─────────────────────────────────────────────────────────

export function SceneRendererHost({ outputLines = [] }: { outputLines?: string[] }) {
  const currentIndex = usePlaybackStore((s) => s.currentIndex);
  const steps        = usePlaybackStore((s) => s.steps);
  const step         = steps[currentIndex];

  // Code overlay removed — will be separate floating window later

  // Extract array entries from dsSnapshot. Gated to primaryType === "array" —
  // hashmap/hashset primary snapshots also have an `entries` array, but their
  // entry.value shape (a {key,value} object, or a plain number meant for a
  // set widget) is not an ArrayEntry and must not flow into ArrayWidget.
  type AnySnap = { type: string; entries: ArrayEntry[] };
  const snap    = (step?.dsSnapshot as unknown) as AnySnap | undefined;
  const primaryType = (step?.dsSnapshot as { type?: string } | undefined)?.type;
  const entries = primaryType === "array" ? (snap?.entries ?? []) : [];

  const highlights = step?.highlight ?? [];
  const pointers   = step?.pointers ?? [];
  const variables  = step?.variables ?? {};

  // Extract all hashmap states injected by the interpreter
  const hashmapData = (variables.__hashmaps__ ?? {}) as Record<string, HashMapPair[]>;

  // Extract secondary arrays and call tree from interpreter metadata
  const allArrays   = step?.allArrays;
  const callTree    = (variables.__callTree__ ?? []) as CallTreeNodeData[];
  const callPath    = (variables.__callPath__ ?? []) as string[];
  const namedArrays  = (variables.__namedArrays__  ?? []) as Array<{ name: string; values: number[]; as?: ContainerKind }>;
  const matrix2D     = (variables.__matrix2D__     ?? []) as Array<{ name: string; rows: number[][] }>;
  const matrices = (variables.__matrices__ ?? []) as Array<{ name: string; rows: number[][] }>;

  const texts = (variables.__texts__ ?? {}) as Record<string, string[]>;
  const graphs = (variables.__graphs__ ?? []) as GraphData[];

  // List and tree nodes, with the variables that point at each one
  const graph = variables.__nodes__ as { nodes: GraphNode[]; pointers: Record<string, string[]> } | undefined;
  const nodeVars = new Set(Object.values(graph?.pointers ?? {}).flat());

  // Matrix overlays are driven by the live values in the step, not by annotations.
  const matrixWalls = detectWalls(variables as Record<string, unknown>);

  // Visit-order trail: cell ids in the order they were first touched up to this step.
  // A dp table rewrites the same cells many times over, so the numbering would be
  // meaningless noise there — only near-single-visit traversals keep the trail.
  const matrixNames = [...matrices, ...matrix2D].map((m) => m.name).join(",");
  const matrixTrail = useMemo(() => {
    const names = matrixNames ? matrixNames.split(",") : [];
    if (names.length === 0) return null;
    const order = new Map<string, number>();
    let visits = 0;
    for (let i = 0; i <= currentIndex && i < steps.length; i++) {
      for (const h of steps[i]?.highlight ?? []) {
        const m = h.targetId.match(/^(.+)_(\d+)_(\d+)$/);
        if (!m || !names.includes(m[1])) continue;
        visits++;
        if (!order.has(h.targetId)) order.set(h.targetId, order.size + 1);
      }
    }
    return visits > order.size * 1.5 ? null : order;
  }, [steps, currentIndex, matrixNames]);

  // ── Rich viz widget hint resolution (Task A5) ───────────────────────────
  const hints = (step?.viz?.widgets ?? []) as WidgetHint[];
  const hintFor = (name: string) => hints.find((h) => h.target === name);
  // maps/arrays claimed purely as another hint's needTarget render nowhere (folded into the FreqCards widget)
  const needTargetNames = new Set(hints.filter((h) => h.needTarget).map((h) => h.needTarget as string));
  const pointerRoles = (step?.viz?.pointerRoles ?? {}) as Record<string, string>;
  /** position -> the index variables standing on it, for the string `name` */
  const marksFor = (name: string) => {
    const cursors = step?.viz?.cursors;
    if (cursors?.target !== name) return undefined;
    const marks = new Map<number, string>();
    for (const variable of cursors.names) {
      const at = variables[variable];
      if (typeof at === "number") marks.set(at, [marks.get(at), variable].filter(Boolean).join(", "));
    }
    return marks;
  };

  // Primary-channel hints always target "array" by convention (see Task A4)
  const primaryHint = hintFor("array");
  const primaryMapPairs = primaryType === "hashmap"
    ? (((step?.dsSnapshot as unknown as { entries?: unknown } | undefined)?.entries ?? []) as { id: string; value: { key: string; value: number } }[])
        .map((e) => ({ key: e.value.key, value: e.value.value }))
    : [];
  const primarySetItems = primaryType === "hashset"
    ? (((step?.dsSnapshot as unknown as { entries?: unknown } | undefined)?.entries ?? []) as { id: string; value: number }[])
        .map((e) => ({ key: String(e.value), value: e.value }))
    : [];

  // ── Infinite canvas pan/zoom state ──────────────────────────────────────
  const [pan,  setPan]  = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const isPanning       = useRef(false);
  const panStart        = useRef({ x: 0, y: 0 });

  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const moved     = useRef(false); // the user's own view is left alone
  const fitted    = useRef(1);     // only gets smaller during a run, so the picture does not pulse

  // ── Fit the picture to the panel ───────────────────────────────────────
  const fit = useCallback(() => {
    const host = hostRef.current, canvas = canvasRef.current;
    if (!host || !canvas || moved.current) return;
    const { offsetWidth: w, offsetHeight: h } = canvas;
    const W = host.clientWidth, top = 56; // the caption sits there
    const height = (part: string) => host.querySelector<HTMLElement>(`.scene-host__${part}`)?.offsetHeight ?? 0;
    const totals = height("aggregates"); // they float 40px above the bottom edge
    const H = host.clientHeight - top - Math.max(height("output"), totals && totals + 40);
    if (W <= 0 || H <= 0) return;
    const z = fitted.current = Math.max(MIN_FIT, Math.min(fitted.current, W / w, H / h));
    // centred, or from the top left corner when it is still too big
    setZoom(z);
    setPan({ x: Math.max(0, (w * z - W) / 2), y: top + Math.max(H, h * z) / 2 - host.clientHeight / 2 });
  }, []);

  useEffect(() => {
    const watch = new ResizeObserver(fit); // also calls at once, before the first paint
    watch.observe(hostRef.current!);
    watch.observe(canvasRef.current!);
    return () => watch.disconnect();
  }, [fit]);

  // ── Pan handlers ───────────────────────────────────────────────────────
  const onMouseDown = useCallback((e: React.MouseEvent) => {
    if (e.button !== 0) return;
    isPanning.current = true;
    panStart.current  = { x: e.clientX - pan.x, y: e.clientY - pan.y };
  }, [pan]);

  const onMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isPanning.current) return;
    moved.current = true;
    setPan({ x: e.clientX - panStart.current.x, y: e.clientY - panStart.current.y });
  }, []);

  const stopPan = useCallback(() => { isPanning.current = false; }, []);

  // ── Wheel zoom ─────────────────────────────────────────────────────────
  const onWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    moved.current = true;
    const delta = e.deltaY > 0 ? -0.1 : 0.1;
    setZoom((z) => Math.min(3, Math.max(0.2, z + delta)));
  }, []);

  const zoomIn    = () => { moved.current = true; setZoom((z) => Math.min(3,   z + 0.15)); };
  const zoomOut   = () => { moved.current = true; setZoom((z) => Math.max(0.2, z - 0.15)); };
  const recenter  = useCallback(() => { moved.current = false; fitted.current = 1; fit(); }, [fit]);

  // a new run starts from a fresh fit
  useEffect(() => usePlaybackStore.subscribe((now, before) => {
    if (now.steps !== before.steps) requestAnimationFrame(recenter);
  }), [recenter]);

  // ── Render ──────────────────────────────────────────────────────────────
  const hasContent = !!graph || graphs.length > 0 || entries.length > 0 ||Object.keys(hashmapData).length > 0 || callTree.length > 0 || namedArrays.length > 0 || matrix2D.length > 0 || matrices.length > 0
    || (primaryType === "hashmap" && primaryMapPairs.length > 0) || (primaryType === "hashset" && primarySetItems.length > 0)
    || Object.keys(variables).length > 0;

  return (
    <div
      className="scene-host"
      ref={hostRef}
      onMouseDown={onMouseDown}
      onMouseMove={onMouseMove}
      onMouseUp={stopPan}
      onMouseLeave={stopPan}
      onWheel={onWheel}
    >
      {/* Toolbar — zoom controls top-right */}
      <div className="scene-host__toolbar">
        <CanvasControls onZoomIn={zoomIn} onZoomOut={zoomOut} onRecenter={recenter} />
      </div>

      {/* Code overlay removed — will be separate floating window later */}

      {/* Zoom indicator */}
      {zoom !== 1 && (
        <div className="scene-host__zoom-indicator">{Math.round(zoom * 100)}%</div>
      )}

      {/* Step progress strip */}
      {steps.length > 1 && (
        <div className="scene-host__progress">
          <div
            className="scene-host__progress-fill"
            style={{ width: `${(currentIndex / (steps.length - 1)) * 100}%` }}
          />
        </div>
      )}

      {/* Operation caption */}
      {step?.message && (
        <div className={`scene-host__caption scene-host__caption--${step.viz?.captionKind ?? "info"}`}>
          <span>{step.message}</span>
        </div>
      )}

      {/* Infinite canvas */}
      <div
        className="scene-host__canvas"
        ref={canvasRef}
        style={{
          transform: `translate(calc(-50% + ${pan.x}px), calc(-50% + ${pan.y}px)) scale(${zoom})`,
          transformOrigin: "center center",
        }}
      >
        {!hasContent && (
          <div className="scene-host__empty-hint">
            Compile and Run your code to visualize data structures
          </div>
        )}

        {/* Primary array + param secondary arrays + named local arrays stacked vertically */}
        {(entries.length > 0 || namedArrays.length > 0 || primaryMapPairs.length > 0 || primarySetItems.length > 0) && (
          <div className="scene-host__arrays-column">
            {entries.length > 0 && (
              <ArrayWidget
                label={step?.arrayName || "array"}
                entries={entries}
                highlights={highlights as { targetId: string; kind: string }[]}
                pointers={pointers as { label: string; targetId: string }[]}
                headerText={step?.viz?.headerText}
                region={step?.viz?.regions?.find(
                  (r) => r.kind === "window" &&
                    (r.target === (step?.arrayName ?? "array") || r.target === "array")
                )}
                pointerRoles={step?.viz?.pointerRoles as Record<string, string> | undefined}
                stepIndex={currentIndex}
              />
            )}
            {primaryType === "hashmap" && primaryMapPairs.length > 0 && (
              primaryHint?.kind === "freqmap" ? (
                <FreqCardsWidget
                  label={step?.arrayName || "map"}
                  counts={primaryMapPairs.map((p) => ({ key: String(p.key), value: p.value }))}
                />
              ) : primaryHint?.kind === "set" ? (
                <SetChipsWidget
                  label={step?.arrayName || "map"}
                  items={primaryMapPairs.map((p) => ({ key: String(p.key), value: p.value }))}
                />
              ) : (
                <HashMapWidget
                  label={step?.arrayName || "map"}
                  pairs={primaryMapPairs}
                />
              )
            )}
            {primaryType === "hashset" && primarySetItems.length > 0 && (
              <SetChipsWidget
                label={step?.arrayName || "set"}
                items={primarySetItems}
              />
            )}
            {allArrays && Object.entries(allArrays).map(([name, arr]) => (
              <ArrayWidget
                key={name}
                label={name}
                entries={arr}
                highlights={[]}
                pointers={[]}
                region={step?.viz?.regions?.find((r) => r.kind === "window" && r.target === name)}
                pointerRoles={step?.viz?.pointerRoles as Record<string, string> | undefined}
                stepIndex={currentIndex}
              />
            ))}
            {namedArrays.map(({ name, values, as }) => {
              const hint = hintFor(name);
              const container = as ?? (hint?.kind === "deque" ? "deque" : undefined);
              if (container) {
                return <ContainerWidget key={name} label={name} kind={container} values={values} />;
              }
              if (hint?.kind === "chart") {
                const chartPointers = (pointers as { label: string; targetId: string }[])
                  .filter((p) => p.targetId.startsWith(`${name}_`))
                  .map((p) => {
                    const m = /_(\d+)$/.exec(p.targetId);
                    return m ? { label: p.label, index: Number(m[1]) } : null;
                  })
                  .filter((p): p is { label: string; index: number } => p !== null);
                return (
                  <ChartWidget
                    key={name}
                    label={name}
                    values={values}
                    pointers={chartPointers}
                    pointerRoles={pointerRoles}
                    overlays={hint.overlays ? [...hint.overlays] : undefined}
                  />
                );
              }
              return (
                <ArrayWidget
                  key={name}
                  label={name}
                  entries={values.map((v, i) => ({ id: `${name}_${i}`, value: v }))}
                  highlights={[]}
                  pointers={[]}
                  region={step?.viz?.regions?.find((r) => r.kind === "window" && r.target === name)}
                  pointerRoles={step?.viz?.pointerRoles as Record<string, string> | undefined}
                  stepIndex={currentIndex}
                />
              );
            })}
          </div>
        )}

        {graphs.map((g) => <GraphWidget key={g.name} {...g} />)}

        {/* Linked lists and trees */}
        {graph && [false, true].map((tree) => {
          const nodes = graph.nodes.filter((n) => n.tree === tree);
          return nodes.length > 0 && <NodeGraphWidget key={String(tree)} nodes={nodes} pointers={graph.pointers} tree={tree} />;
        })}

        {/* Recursion tree */}
        {callTree.length > 0 && (
          <RecursionTreeWidget nodes={callTree} activePath={callPath} />
        )}

        {/* 2D matrix widgets (vector<vector<int>> params and locals) */}
        {matrices.map(({ name, rows }) => {
          const hint = hintFor(name);
          if (hint?.kind === "board") {
            return (
              <BoardWidget
                key={name}
                label={name}
                rows={rows}
                boxSize={hint.boxSize}
                highlights={highlights as { targetId: string; kind: string }[]}
                stepIndex={currentIndex}
              />
            );
          }
          return (
            <MatrixWidget
              key={name}
              label={name}
              rows={rows}
              highlights={highlights as { targetId: string; kind: string }[]}
              walls={matrixWalls}
              trail={matrixTrail}
              stepIndex={currentIndex}
            />
          );
        })}

        {/* 2D matrix widgets (e.g. vector<vector<int>> result via push_back) */}
        {matrix2D.map(({ name, rows }) => {
          const hint = hintFor(name);
          if (hint?.kind === "board") {
            return (
              <BoardWidget
                key={name}
                label={name}
                rows={rows}
                boxSize={hint.boxSize}
                highlights={highlights as { targetId: string; kind: string }[]}
                stepIndex={currentIndex}
              />
            );
          }
          return (
            <MatrixWidget
              key={name}
              label={name}
              rows={rows}
              highlights={highlights as { targetId: string; kind: string }[]}
              walls={matrixWalls}
              trail={matrixTrail}
              stepIndex={currentIndex}
            />
          );
        })}

        {/* Variables as cards */}
        {Object.keys(variables).length > 0 && (
          <div className="scene-host__variables-container">
            {Object.entries(variables)
              // Hide internal variables, and lists/maps that have their own widgets
              .filter(([key, value]) => !key.startsWith("__") && typeof value !== "object" && !nodeVars.has(key))
              .map(([key, value]) =>
                typeof value === "string" && !texts[key] ? (
                  <StringWidget key={key} label={key} text={value} marks={marksFor(key)} />
                ) : (
                  <div key={key} className="scene-host__variable-card">
                    <div className="scene-host__variable-label">{key.toUpperCase()}</div>
                    {(texts[key] ?? [String(value)]).map((part, i) => (
                      <div key={i} className="scene-host__variable-value">{part}</div>
                    ))}
                  </div>
                )
              )}
          </div>
        )}

        {/* Hashmaps */}
        {Object.entries(hashmapData).map(([name, pairs]) => {
          const hint = hintFor(name);
          if (hint?.kind === "freqmap") {
            const needPairs = hint.needTarget ? hashmapData[hint.needTarget] : undefined;
            const need = needPairs
              ? Object.fromEntries(needPairs.map((p) => [String(p.key), p.value]))
              : undefined;
            return (
              <FreqCardsWidget
                key={name}
                label={name}
                counts={pairs.map((p) => ({ key: String(p.key), value: p.value }))}
                need={need}
              />
            );
          }
          if (hint?.kind === "set") {
            return (
              <SetChipsWidget
                key={name}
                label={name}
                items={pairs.map((p) => ({ key: String(p.key), value: p.value }))}
              />
            );
          }
          if (needTargetNames.has(name)) return null; // consumed as another hint's needTarget
          return <HashMapWidget key={name} label={name} pairs={pairs} />;
        })}

        {/* Trace widgets — render inline items directly from hints, independent of data channels */}
        {hints
          .filter((h) => h.kind === "trace")
          .map((h) => (
            <TraceWidget key={h.target} label={h.target} items={h.items ? [...h.items] : []} />
          ))}
      </div>

      {/* Output panel — fixed to bottom of scene host, outside the canvas */}
      {outputLines.length > 0 && (
        <div className="scene-host__output">
          <span className="scene-host__output-label">output</span>
          <div className="scene-host__output-lines">
            {/* Only show the final return value, not all intermediate outputs */}
            <span className="scene-host__output-line">{outputLines[outputLines.length - 1]}</span>
          </div>
        </div>
      )}

      {step?.viz?.aggregates && Object.keys(step.viz.aggregates).length > 0 && (
        <div className="scene-host__aggregates">
          {Object.entries(step.viz.aggregates).map(([k, v]) => (
            <span key={k} className="scene-host__aggregate">
              <span className="scene-host__aggregate-label">{k}</span>
              <span className="scene-host__aggregate-value">{String(v)}</span>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
