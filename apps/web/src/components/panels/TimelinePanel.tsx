import type { EngineHandle } from "../../hooks/useEngineBridge";
import "../../styles/TimelinePanel.scss";

interface TimelinePanelProps {
  engineRef: EngineHandle;
}

export function TimelinePanel({ engineRef }: TimelinePanelProps) {
  const { steps, currentIndex, seek } = engineRef;

  return (
    <div className="timeline-panel">
      {steps.map((step, idx) => (
        <div
          key={idx}
          className={`timeline-panel__row${idx === currentIndex ? " timeline-panel__row--active" : ""}`}
          onClick={() => seek(idx)}
        >
          <div className="timeline-panel__chip">Step {idx + 1}</div>
          <span className="timeline-panel__desc">
            {step.description ?? step.action?.type ?? "step"}
          </span>
        </div>
      ))}
      {!steps.length && <div className="timeline-panel__empty">No steps generated yet</div>}
    </div>
  );
}
