import type { EngineHandle } from "../../hooks/useEngineBridge";
import "../../styles/SpeedControl.scss";

interface SpeedControlProps {
  engineRef: EngineHandle;
}

const SPEEDS = [0.25, 0.5, 1, 2, 4];

export function SpeedControl({ engineRef }: SpeedControlProps) {
  return (
    <div className="speed-control">
      <span className="speed-control__icon">⚡</span>
      <select
        value={engineRef.speed}
        onChange={(e) => engineRef.setSpeed(Number(e.target.value))}
      >
        {SPEEDS.map((s) => (
          <option key={s} value={s}>
            {s}x
          </option>
        ))}
      </select>
    </div>
  );
}
