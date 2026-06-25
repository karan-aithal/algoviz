import { useRef, useState, useEffect, useCallback } from "react";
import { usePlaybackStore } from "../../store/usePlaybackStore";
import { CodePanel } from "../panels/CodePanel";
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
  label, entries, highlights, pointers, maxBarPx,
}: {
  label: string;
  entries: ArrayEntry[];
  highlights: { targetId: string; kind: string }[];
  pointers:   { label: string; targetId: string }[];
  maxBarPx: number;
}) {
  const maxVal = Math.max(1, ...entries.map((e) => e.value));
  return (
    <div className="scene-host__widget">
      <div className="scene-host__widget-label">{label}</div>
      <div className="scene-host__bars">
        {entries.length === 0 && <div className="scene-host__empty">empty</div>}
        {entries.map((entry, idx) => {
          // Separate index pointers ("[0]") from variable pointers ("i", "j")
          const idxPointer  = pointers.find((p) => p.targetId === entry.id && p.label.startsWith("["));
          const varPtrs     = pointers.filter((p) => p.targetId === entry.id && !p.label.startsWith("["));
          const highlight  = highlights.find((h) => h.targetId === entry.id);
          const hClass     = highlight ? (HIGHLIGHT_CLASS[highlight.kind] ?? "") : "";
          const height     = Math.max(24, (Math.abs(entry.value) / maxVal) * maxBarPx);
          return (
            <div key={entry.id} className="scene-host__column">
              <span className="scene-host__value">{entry.value}</span>
              <div
                className={`scene-host__bar${hClass ? ` ${hClass}` : ""}${idxPointer ? " scene-host__bar--pointed" : ""}`}
                style={{ height: `${height}px` }}
              >
                {idxPointer && <span className="scene-host__pointer-label">{idxPointer.label}</span>}
              </div>
              <span className={`scene-host__index${varPtrs.length > 0 ? " scene-host__index--active" : ""}`}>{idx}</span>
              {varPtrs.length > 0 && (
                <div className="scene-host__var-pointers">
                  {varPtrs.map((p) => (
                    <span key={p.label} className="scene-host__var-pointer">↑ {p.label}</span>
                  ))}
                </div>
              )}
            </div>
          );
        })}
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

export function SceneRendererHost({ outputLines = [], sourceCode }: { outputLines?: string[]; sourceCode?: string }) {
  const currentIndex = usePlaybackStore((s) => s.currentIndex);
  const steps        = usePlaybackStore((s) => s.steps);
  const step         = steps[currentIndex];

  // Code overlay state
  const [codeOpen, setCodeOpen] = useState(false);
  const codeContainerRef = useRef<HTMLDivElement>(null);

  // Auto-scroll active line into view
  useEffect(() => {
    if (!codeOpen || !codeContainerRef.current) return;
    const activeLine = codeContainerRef.current.querySelector(".code-panel__line--active") as HTMLElement | null;
    if (activeLine) activeLine.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [step?.lineRef?.line, codeOpen]);

  // Extract array entries from dsSnapshot
  type AnySnap = { type: string; entries: ArrayEntry[] };
  const snap    = (step?.dsSnapshot as unknown) as AnySnap | undefined;
  const entries = snap?.entries ?? [];

  const highlights = step?.highlight   ?? [];
  const pointers   = step?.pointers    ?? [];
  const variables  = step?.variables   ?? {};

  // Extract all hashmap states injected by the interpreter
  const hashmapData = (variables.__hashmaps__ ?? {}) as Record<string, HashMapPair[]>;

  // ── Infinite canvas pan/zoom state ──────────────────────────────────────
  const [pan,  setPan]  = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const isPanning       = useRef(false);
  const panStart        = useRef({ x: 0, y: 0 });

  // Max bar height
  const hostRef    = useRef<HTMLDivElement>(null);
  const [maxBarPx, setMaxBarPx] = useState(200);

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      setMaxBarPx(Math.max(40, entry.contentRect.height * 0.55));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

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

      {/* Code overlay — top-left */}
      {sourceCode && (
        <div className="scene-host__code-overlay">
          <button
            className={`scene-host__code-toggle${codeOpen ? " scene-host__code-toggle--open" : ""}`}
            onClick={() => setCodeOpen((o) => !o)}
            title={codeOpen ? "Hide code" : "Show code"}
          >
            <span className="material-symbols-outlined">code</span>
          </button>
          {codeOpen && (
            <div
              className="scene-host__code-panel"
              ref={codeContainerRef}
              onMouseDown={(e) => e.stopPropagation()}
              onWheel={(e) => e.stopPropagation()}
            >
              <CodePanel
                sourceLines={sourceCode.split("\n")}
                currentLine={step?.lineRef?.line}
              />
            </div>
          )}
        </div>
      )}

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
            label="array"
            entries={entries}
            highlights={highlights as { targetId: string; kind: string }[]}
            pointers={pointers as { label: string; targetId: string }[]}
            maxBarPx={maxBarPx}
          />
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
            {outputLines.map((line, i) => (
              <span key={i} className="scene-host__output-line">{line}</span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
