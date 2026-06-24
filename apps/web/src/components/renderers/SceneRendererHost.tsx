import { usePlaybackStore } from "../../store/usePlaybackStore";
import "../../styles/SceneRendererHost.scss";

const MAX_BAR_HEIGHT = 240;

export function SceneRendererHost() {
  const currentIndex = usePlaybackStore((s) => s.currentIndex);
  const steps = usePlaybackStore((s) => s.steps);
  const step = steps[currentIndex];
  const entries = (step?.snapshot as { entries?: { id: string; value: number }[] })?.entries ?? [];
  const pointers = (step?.pointers as { name: string; index: number }[]) ?? [];
  const maxVal = Math.max(1, ...entries.map((e) => e.value));

  return (
    <div className="scene-host">
      <div className="scene-host__toolbar">
        <div className="scene-host__view-toggle">
          <button className="scene-host__view-btn scene-host__view-btn--active">Bar</button>
          <button className="scene-host__view-btn">Scatter</button>
        </div>
      </div>

      <div className="scene-host__bars">
        {entries.length === 0 && <div className="scene-host__empty">No scene data</div>}
        {entries.map((entry, idx) => {
          const pointer = pointers.find((p) => p.index === idx);
          const height = Math.max(24, (entry.value / maxVal) * MAX_BAR_HEIGHT);
          return (
            <div key={entry.id} className="scene-host__column">
              <span className="scene-host__value">{entry.value}</span>
              <div
                className={`scene-host__bar${pointer ? " scene-host__bar--active" : ""}`}
                style={{ height: `${height}px` }}
              >
                {pointer && <span className="scene-host__pointer-label">{pointer.name}</span>}
              </div>
              <span className={`scene-host__index${pointer ? " scene-host__index--active" : ""}`}>{idx}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
