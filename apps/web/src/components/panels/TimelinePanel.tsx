	import type { RefObject } from "react";
import { ExecutionEngine } from "@algoviz/core/engine/services/ExecutionEngine";
import { usePlaybackStore } from "../../store/usePlaybackStore";

interface Props {
  engineRef: RefObject<ExecutionEngine | null>;
}

export function TimelinePanel({ engineRef }: Props) {
  const { steps, currentIndex } = usePlaybackStore();

  return (
    <div className="timeline-panel">
      <input
        type="range"
        min={0}
        max={Math.max(steps.length - 1, 0)}
        value={currentIndex}
        onChange={(e) => engineRef.current?.dispatch({ type: "Scrub", index: Number(e.target.value) })}
      />
      <div className="timeline-markers">
        {steps.map((s, i) =>
          s.isBreakpoint ? (
            <span key={s.stepId} className="breakpoint-marker" style={{ left: `${(i / steps.length) * 100}%` }} />
          ) : null
        )}
      </div>
    </div>
  );
}