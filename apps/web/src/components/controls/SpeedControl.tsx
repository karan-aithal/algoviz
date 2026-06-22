	import type { RefObject } from "react";
import { ExecutionEngine } from "@algoviz/core/engine/services/ExecutionEngine";
import { usePlaybackStore } from "../../store/usePlaybackStore";

interface Props {
  engineRef: RefObject<ExecutionEngine | null>;
}

const SPEEDS = [0.5, 1, 1.5, 2, 4];

export function SpeedControl({ engineRef }: Props) {
  const speed = usePlaybackStore((s) => s.speed);
  const setSpeed = usePlaybackStore((s) => s.setSpeed);

  return (
    <select
      className="speed-control"
      value={speed}
      onChange={(e) => {
        const next = Number(e.target.value);
        setSpeed(next);
        engineRef.current?.dispatch({ type: "SetSpeed", speed: next });
      }}
    >
      {SPEEDS.map((s) => (
        <option key={s} value={s}>{s}x</option>
      ))}
    </select>
  );
}