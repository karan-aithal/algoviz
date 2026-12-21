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
      <span className="playback-controls__counter">
        {steps.length ? currentIndex + 1 : 0} / {steps.length}
      </span>
      <div className="playback-controls__buttons">
        <button onClick={restart} disabled={atStart} title="Restart">
          ⟲
        </button>
        <button className="playback-controls__step" onClick={prev} disabled={atStart} title="Previous step">
          ←
        </button>
        {isPlaying ? (
          <button className="playback-controls__play" onClick={pause} title="Pause">
            ⏸
          </button>
        ) : (
          <button className="playback-controls__play" onClick={play} disabled={atEnd} title="Play">
            ▶
          </button>
        )}
        <button className="playback-controls__step" onClick={next} disabled={atEnd} title="Next step">
          →
        </button>
      </div>
    </div>
  );
}
