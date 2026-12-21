import { usePlaybackStore } from "../../store/usePlaybackStore";
import { formatValueShort } from "./formatValue";
import "../../styles/CallStackPanel.scss";

export function CallStackPanel() {
  const currentIndex = usePlaybackStore((s) => s.currentIndex);
  const steps = usePlaybackStore((s) => s.steps);
  const frames = steps[currentIndex]?.callStack ?? [];

  return (
    <div className="call-stack-panel">
      <div className="call-stack-panel__header">
        <span>Call Stack</span>
        <span className="call-stack-panel__count">{frames.length}</span>
      </div>
      <div className="call-stack-panel__body">
        {frames.length ? (
          [...frames].reverse().map((frame, i) => {
            const depth = frames.length - 1 - i;
            const isTop = i === 0;
            const vars = Object.entries(frame.variables).filter(([k]) => !k.startsWith("__"));
            return (
              <div
                key={`${frame.functionName}_${depth}`}
                className={`call-stack-panel__frame${isTop ? " call-stack-panel__frame--active" : ""}`}
                style={{ paddingLeft: `${12 + depth * 10}px` }}
              >
                <div className="call-stack-panel__frame-head">
                  <span className="call-stack-panel__frame-name">{frame.functionName}</span>
                  <span className="call-stack-panel__frame-line">{frame.line}</span>
                </div>
                {vars.length > 0 && (
                  <div className="call-stack-panel__frame-vars">
                    {vars.map(([k, v]) => (
                      <span key={k}>
                        {k} = <span className="call-stack-panel__frame-var-value">{formatValueShort(v)}</span>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            );
          })
        ) : (
          <div className="call-stack-panel__empty">No active call stack</div>
        )}
      </div>
    </div>
  );
}
