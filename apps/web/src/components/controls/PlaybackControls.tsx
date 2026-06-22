import type { RefObject } from "react";
import { ExecutionEngine } from "@algoviz/core/engine/services/ExecutionEngine";
import { usePlaybackStore } from "../../store/usePlaybackStore";

interface Props {
  engineRef: RefObject<ExecutionEngine | null>;
}

export function PlaybackControls({ engineRef }: Props) {
  const status = usePlaybackStore((s) => s.status);

  const dispatch = (type: "Play" | "Pause" | "StepForward" | "StepBackward") => {
    engineRef.current?.dispatch({ type });
  };

  return (
    <div className="playback-controls">
      <button onClick={() => dispatch("StepBackward")}>⏮</button>
      {status === "playing" ? (
        <button onClick={() => dispatch("Pause")}>⏸</button>
      ) : (
        <button onClick={() => dispatch("Play")}>▶</button>
      )}
      <button onClick={() => dispatch("StepForward")}>⏭</button>
    </div>
  );
}