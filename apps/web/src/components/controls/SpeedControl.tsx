import type { EngineHandle } from "../../hooks/useEngineBridge";
import "../../styles/SpeedControl.scss";

interface SpeedControlProps {
  engineRef: EngineHandle;
}

const SPEEDS = [0.25, 0.5, 1, 2, 4];

export function SpeedControl({ engineRef }: SpeedControlProps) {
  return (
    <div className="speed-control">
      {SPEEDS.map((s) => (
        <button
          key={s}
          className={engineRef.speed === s ? "speed-control__seg--active" : undefined}
          onClick={() => engineRef.setSpeed(s)}
          title={`${s}× speed`}
        >
          {s}×
        </button>
      ))}
    </div>
  );
}
