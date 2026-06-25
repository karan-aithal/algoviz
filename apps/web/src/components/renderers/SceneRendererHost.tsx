import { useRef, useState, useEffect } from "react";
import { usePlaybackStore } from "../../store/usePlaybackStore";
import "../../styles/SceneRendererHost.scss";

const HIGHLIGHT_CLASS: Record<string, string> = {
  compare: "scene-host__bar--compare",
  swap: "scene-host__bar--swap",
  sorted: "scene-host__bar--sorted",
  active: "scene-host__bar--active",
  error: "scene-host__bar--error",
};

export function SceneRendererHost() {
  const currentIndex = usePlaybackStore((s) => s.currentIndex);
  const steps = usePlaybackStore((s) => s.steps);
  const step = steps[currentIndex];
  const dsSnapshot = (step?.dsSnapshot as unknown) as { entries?: { id: string; value: number }[] } | undefined;
  const entries = dsSnapshot?.entries ?? [];
  const pointers = step?.pointers ?? [];
  const highlights = step?.highlight ?? [];
  const maxVal = Math.max(1, ...entries.map((e) => e.value));

  const barsRef = useRef<HTMLDivElement>(null);
  const [maxBarPx, setMaxBarPx] = useState(200);

  useEffect(() => {
    const el = barsRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      // Reserve ~60px for value label + index label
      setMaxBarPx(Math.max(40, entry.contentRect.height - 60));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div className="scene-host">
      <div className="scene-host__toolbar">
        <div className="scene-host__view-toggle">
          <button className="scene-host__view-btn scene-host__view-btn--active">Bar</button>
          <button className="scene-host__view-btn">Scatter</button>
        </div>
      </div>

      <div className="scene-host__bars" ref={barsRef}>
        {entries.length === 0 && <div className="scene-host__empty">No scene data</div>}
        {entries.map((entry, idx) => {
          const pointer = pointers.find((p) => p.targetId === entry.id);
          const highlight = highlights.find((h) => h.targetId === entry.id);
          const highlightClass = highlight ? (HIGHLIGHT_CLASS[highlight.kind] ?? "") : "";
          const height = Math.max(24, (entry.value / maxVal) * maxBarPx);
          return (
            <div key={entry.id} className="scene-host__column">
              <span className="scene-host__value">{entry.value}</span>
              <div
                className={`scene-host__bar${highlightClass ? ` ${highlightClass}` : ""}${pointer ? " scene-host__bar--pointed" : ""}`}
                style={{ height: `${height}px` }}
              >
                {pointer && <span className="scene-host__pointer-label">{pointer.label}</span>}
              </div>
              <span className={`scene-host__index${pointer ? " scene-host__index--active" : ""}`}>{idx}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
