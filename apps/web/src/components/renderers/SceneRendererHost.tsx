import { useRef, useState, useCallback } from "react";
import { usePlaybackStore } from "../../store/usePlaybackStore";
import "../../styles/SceneRendererHost.scss";

// ── Types ──────────────────────────────────────────────────────────────────

interface ArrayEntry  { id: string; value: number }
interface HashMapPair { key: number; value: number }

const HIGHLIGHT_CLASS: Record<string, string> = {
  compare: "scene-host__bar--compare",
  swap:    "scene-host__bar--swap",
  sorted:  "scene-host__bar--sorted",
  active:  "scene-host__bar--active",
  error:   "scene-host__bar--error",
};

// ── Array renderer ─────────────────────────────────────────────────────────

function ArrayWidget({
  label, entries, highlights, pointers = [],
}: {
  label: string;
  entries: ArrayEntry[];
  highlights: { targetId: string; kind: string }[];
  pointers?: { label: string; targetId: string }[];
}) {
  return (
    <div className="scene-host__array-widget">
      <div className="scene-host__array-label">{label.toUpperCase()}</div>
      <div className="scene-host__array-grid">
        {entries.length === 0 ? (
          <div className="scene-host__array-empty">empty</div>
        ) : (
          <>
            {/* Values row */}
            <div className="scene-host__array-values">
              {entries.map((entry) => {
                const highlight = highlights.find((h) => h.targetId === entry.id);
                const hClass = highlight ? (HIGHLIGHT_CLASS[highlight.kind] ?? "") : "";
                return (
                  <div key={entry.id} className={`scene-host__array-cell${hClass ? ` ${hClass}` : ""}`}>
                    <span className="scene-host__array-value">{entry.value}</span>
                  </div>
                );
              })}
            </div>
            {/* Indices row */}
            <div className="scene-host__array-indices">
              {entries.map((_, idx) => (
                <div key={idx} className="scene-host__array-index">
                  <span>{idx}</span>
                </div>
              ))}
            </div>
            {/* Pointers row - below indices */}
            {pointers.length > 0 && (
              <div className="scene-host__array-pointers">
                {entries.map((entry) => {
                  const ptrs = pointers.filter((p) => p.targetId === entry.id);
                  return (
                    <div key={`${entry.id}-ptr`} className="scene-host__array-pointer">
                      {ptrs.map((ptr, idx) => (
                        <span key={idx} className="scene-host__pointer-label">{ptr.label}</span>
                      ))}
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

// ── HashMap renderer ──────────────────────────────────────────────────────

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

  // Extract array entries from dsSnapshot
  type AnySnap = { type: string; entries: ArrayEntry[] };
  const snap    = (step?.dsSnapshot as unknown) as AnySnap | undefined;
  const entries = snap?.entries ?? [];

  const highlights = step?.highlight ?? [];
  const pointers   = step?.pointers ?? [];
  const variables  = step?.variables ?? {};

  // Extract all hashmap states injected by the interpreter
  const hashmapData = (variables.__hashmaps__ ?? {}) as Record<string, HashMapPair[]>;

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
  const hasContent = entries.length > 0 || Object.keys(hashmapData).length > 0;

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

        {/* Primary array */}
        {entries.length > 0 && (
          <ArrayWidget
            label={(step as any)?.arrayName as string || "array"}
            entries={entries}
            highlights={highlights as { targetId: string; kind: string }[]}
            pointers={pointers as { label: string; targetId: string }[]}
          />
        )}

        {/* Variables as cards */}
        {Object.keys(variables).length > 0 && (
          <div className="scene-host__variables-container">
            {Object.entries(variables)
              .filter(([key]) => !key.startsWith("__")) // Hide internal variables
              .map(([key, value]) => (
                <div key={key} className="scene-host__variable-card">
                  <div className="scene-host__variable-label">{key.toUpperCase()}</div>
                  <div className="scene-host__variable-value">{String(value)}</div>
                </div>
              ))}
          </div>
        )}

        {/* Hashmaps */}
        {Object.entries(hashmapData).map(([name, pairs]) => (
          <HashMapWidget key={name} label={name} pairs={pairs} />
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
    </div>
  );
}
