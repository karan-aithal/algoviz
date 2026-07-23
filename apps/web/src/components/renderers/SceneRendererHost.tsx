import { useRef, useState, useCallback } from "react";
import { usePlaybackStore } from "../../store/usePlaybackStore";
import type { WidgetHint } from "@algoviz/core/models/VizHints";
import { FreqCardsWidget, SetChipsWidget, DequeWidget, TraceWidget, ChartWidget, BoardWidget } from "./VizWidgets";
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

// ── Array renderer ─────────────────────────────────────────────────────────

function ArrayWidget({
  label, entries, highlights, pointers = [], headerText, region, pointerRoles = {},
}: {
  label: string;
  entries: ArrayEntry[];
  highlights: { targetId: string; kind: string }[];
  pointers?: { label: string; targetId: string }[];
  headerText?: string;
  region?: { fromIndex: number; toIndex: number; dimOutside: boolean };
  pointerRoles?: Record<string, string>;
}) {
  const from = region ? Math.max(0, Math.min(region.fromIndex, entries.length - 1)) : -1;
  const to   = region ? Math.max(0, Math.min(region.toIndex,   entries.length - 1)) : -1;
  const hasPointers = pointers.length > 0;
  return (
    <div className="scene-host__array-widget">
      <div className="scene-host__array-label">
        {headerText ?? label.toUpperCase()}
      </div>
      <div className="scene-host__array-grid">
        {entries.length === 0 ? (
          <div className="scene-host__array-empty">empty</div>
        ) : (
          <>
            {/* Pointer chips row — stable slot above values */}
            {hasPointers && (
              <div className="scene-host__array-chips">
                {entries.map((entry) => {
                  const ptrs = pointers.filter((p) => p.targetId === entry.id);
                  return (
                    <div key={`${entry.id}-chip`} className="scene-host__array-chip-slot">
                      {ptrs.map((ptr) => (
                        <span
                          key={ptr.label}
                          className={`scene-host__ptr-chip ${ROLE_CLASS[pointerRoles[ptr.label] ?? ""] ?? "scene-host__ptr-chip--accent"}`}
                        >
                          {ptr.label}
                        </span>
                      ))}
                    </div>
                  );
                })}
              </div>
            )}
            {/* Values row */}
            <div className={`scene-host__array-values${region ? " scene-host__array-values--windowed" : ""}`}>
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
                  <div key={entry.id} className={`scene-host__array-cell${hClass ? ` ${hClass}` : ""}${winClass}`}>
                    <span className="scene-host__array-value">{entry.value}</span>
                  </div>
                );
              })}
            </div>
            {/* Indices row */}
            <div className="scene-host__array-indices">
              {entries.map((_, idx) => (
                <div key={idx} className="scene-host__array-index"><span>{idx}</span></div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ── HashMap renderer ──────────────────────────────────────────────────────

function MatrixWidget({
  label, rows, highlights = [],
}: {
  label: string;
  rows: number[][];
  highlights?: { targetId: string; kind: string }[];
}) {
  return (
    <div className="scene-host__matrix-widget">
      <div className="scene-host__array-label">{label.toUpperCase()}</div>
      <div className="scene-host__matrix-rows">
        {rows.length === 0 ? (
          <div className="scene-host__array-empty">empty</div>
        ) : (
          rows.map((row, r) => (
            <div key={r} className="scene-host__matrix-row">
              <span className="scene-host__matrix-row-idx">[{r}]</span>
              <div className="scene-host__matrix-cells">
                {row.map((v, c) => {
                  const entryId = `${label}_${r}_${c}`;
                  const hl = highlights.find(h => h.targetId === entryId);
                  const hClass = hl ? (HIGHLIGHT_CLASS[hl.kind] ?? "scene-host__bar--active") : "";
                  return (
                    <div key={c} className={`scene-host__array-cell${hClass ? ` ${hClass}` : ""}`}>
                      <span className="scene-host__array-value">{v}</span>
                    </div>
                  );
                })}
              </div>
              <div className="scene-host__matrix-col-indices">
                {row.map((_, c) => (
                  <div key={c} className="scene-host__array-index"><span>{c}</span></div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function StringWidget({ label, text }: { label: string; text: string }) {
  return (
    <div className="scene-host__string-widget">
      <span className="scene-host__string-label">{label.toUpperCase()}</span>
      <div className="scene-host__string-chars">
        {text.length === 0 ? (
          <span className="scene-host__array-empty">empty</span>
        ) : (
          [...text].map((ch, i) => (
            <div key={i} className="scene-host__string-char">{ch}</div>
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
  const allArrays   = (step as any)?.allArrays as Record<string, ArrayEntry[]> | undefined;
  const callTree    = (variables.__callTree__ ?? []) as CallTreeNodeData[];
  const callPath    = (variables.__callPath__ ?? []) as string[];
  const namedArrays  = (variables.__namedArrays__  ?? []) as Array<{ name: string; values: number[] }>;
  const matrix2D     = (variables.__matrix2D__     ?? []) as Array<{ name: string; rows: number[][] }>;
  const matrixParams = (variables.__matrixParams__ ?? []) as Array<{ name: string; rows: number[][] }>;

  // ── Rich viz widget hint resolution (Task A5) ───────────────────────────
  const hints = (step?.viz?.widgets ?? []) as WidgetHint[];
  const hintFor = (name: string) => hints.find((h) => h.target === name);
  // maps/arrays claimed purely as another hint's needTarget render nowhere (folded into the FreqCards widget)
  const needTargetNames = new Set(hints.filter((h) => h.needTarget).map((h) => h.needTarget as string));
  const pointerRoles = (step?.viz?.pointerRoles ?? {}) as Record<string, string>;

  // Primary-channel hints always target "array" by convention (see Task A4)
  const primaryHint = hintFor("array");
  const primaryMapPairs = primaryType === "hashmap"
    ? (((step?.dsSnapshot as any)?.entries ?? []) as { id: string; value: { key: string; value: number } }[])
        .map((e) => ({ key: e.value.key, value: e.value.value }))
    : [];
  const primarySetItems = primaryType === "hashset"
    ? (((step?.dsSnapshot as any)?.entries ?? []) as { id: string; value: number }[])
        .map((e) => ({ key: String(e.value), value: e.value }))
    : [];

  // ── Infinite canvas pan/zoom state ──────────────────────────────────────
  const [pan,  setPan]  = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const isPanning       = useRef(false);
  const panStart        = useRef({ x: 0, y: 0 });

  const hostRef = useRef<HTMLDivElement>(null);

  // ── Pan handlers ───────────────────────────────────────────────────────
  const onMouseDown = useCallback((e: React.MouseEvent) => {
    if (e.button !== 0) return;
    isPanning.current = true;
    panStart.current  = { x: e.clientX - pan.x, y: e.clientY - pan.y };
  }, [pan]);

  const onMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isPanning.current) return;
    setPan({ x: e.clientX - panStart.current.x, y: e.clientY - panStart.current.y });
  }, []);

  const stopPan = useCallback(() => { isPanning.current = false; }, []);

  // ── Wheel zoom ─────────────────────────────────────────────────────────
  const onWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.1 : 0.1;
    setZoom((z) => Math.min(3, Math.max(0.2, z + delta)));
  }, []);

  const zoomIn    = () => setZoom((z) => Math.min(3,   z + 0.15));
  const zoomOut   = () => setZoom((z) => Math.max(0.2, z - 0.15));
  const recenter  = () => { setPan({ x: 0, y: 0 }); setZoom(1); };

  // ── Render ──────────────────────────────────────────────────────────────
  const hasContent = entries.length > 0 || Object.keys(hashmapData).length > 0 || callTree.length > 0 || namedArrays.length > 0 || matrix2D.length > 0 || matrixParams.length > 0
    || (primaryType === "hashmap" && primaryMapPairs.length > 0) || (primaryType === "hashset" && primarySetItems.length > 0);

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
          {step.message}
        </div>
      )}

      {/* Infinite canvas */}
      <div
        className="scene-host__canvas"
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
                label={(step as any)?.arrayName as string || "array"}
                entries={entries}
                highlights={highlights as { targetId: string; kind: string }[]}
                pointers={pointers as { label: string; targetId: string }[]}
                headerText={step?.viz?.headerText}
                region={step?.viz?.regions?.find(
                  (r) => r.kind === "window" &&
                    (r.target === ((step as any)?.arrayName ?? "array") || r.target === "array")
                )}
                pointerRoles={step?.viz?.pointerRoles as Record<string, string> | undefined}
              />
            )}
            {primaryType === "hashmap" && primaryMapPairs.length > 0 && (
              primaryHint?.kind === "freqmap" ? (
                <FreqCardsWidget
                  label={(step as any)?.arrayName as string || "map"}
                  counts={primaryMapPairs.map((p) => ({ key: String(p.key), value: p.value }))}
                />
              ) : primaryHint?.kind === "set" ? (
                <SetChipsWidget
                  label={(step as any)?.arrayName as string || "map"}
                  items={primaryMapPairs.map((p) => ({ key: String(p.key), value: p.value }))}
                />
              ) : (
                <HashMapWidget
                  label={(step as any)?.arrayName as string || "map"}
                  pairs={primaryMapPairs}
                />
              )
            )}
            {primaryType === "hashset" && primarySetItems.length > 0 && (
              <SetChipsWidget
                label={(step as any)?.arrayName as string || "set"}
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
              />
            ))}
            {namedArrays.map(({ name, values }) => {
              const hint = hintFor(name);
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
              if (hint?.kind === "deque") {
                return (
                  <DequeWidget key={name} label={name} items={values.map((v) => ({ value: v }))} />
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
                />
              );
            })}
          </div>
        )}

        {/* Recursion tree */}
        {callTree.length > 0 && (
          <RecursionTreeWidget nodes={callTree} activePath={callPath} />
        )}

        {/* Parameter 2D matrix widgets (vector<vector<int>>& params) */}
        {matrixParams.map(({ name, rows }) => {
          const hint = hintFor(name);
          if (hint?.kind === "board") {
            return (
              <BoardWidget
                key={name}
                label={name}
                rows={rows}
                boxSize={hint.boxSize}
                highlights={highlights as { targetId: string; kind: string }[]}
              />
            );
          }
          return (
            <MatrixWidget
              key={name}
              label={name}
              rows={rows}
              highlights={highlights as { targetId: string; kind: string }[]}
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
              />
            );
          }
          return <MatrixWidget key={name} label={name} rows={rows} />;
        })}

        {/* Variables as cards */}
        {Object.keys(variables).length > 0 && (
          <div className="scene-host__variables-container">
            {Object.entries(variables)
              .filter(([key]) => !key.startsWith("__")) // Hide internal variables
              .map(([key, value]) =>
                typeof value === "string" ? (
                  <StringWidget key={key} label={key} text={value} />
                ) : (
                  <div key={key} className="scene-host__variable-card">
                    <div className="scene-host__variable-label">{key.toUpperCase()}</div>
                    <div className="scene-host__variable-value">{String(value)}</div>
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
