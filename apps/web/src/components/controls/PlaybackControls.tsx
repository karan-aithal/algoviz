import type { EngineHandle } from "../../hooks/useEngineBridge";
import "../../styles/PlaybackControls.scss";

interface PlaybackControlsProps {
  engineRef: EngineHandle;
}

export function PlaybackControls({ engineRef }: PlaybackControlsProps) {
  const { isPlaying, currentIndex, steps, play, pause, next, prev, restart } = engineRef;
  const atStart = currentIndex <= 0;
  const atEnd = currentIndex >= steps.length - 1;

  return (
    <div className="playback-controls">
      <button onClick={restart} disabled={atStart} title="Restart">
        ⏮
      </button>
      <button onClick={prev} disabled={atStart} title="Previous step">
        ◀
      </button>
      {isPlaying ? (
        <button onClick={pause} title="Pause">
          ⏸
        </button>
      ) : (
        <button onClick={play} disabled={atEnd} title="Play">
          ▶
        </button>
      )}
      <button onClick={next} disabled={atEnd} title="Next step">
        ▶|
      </button>
      <span className="playback-controls__counter">
        Step {steps.length ? currentIndex + 1 : 0}/{steps.length}
      </span>
    </div>
  );
}
