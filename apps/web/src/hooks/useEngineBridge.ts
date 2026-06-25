import { useEffect, useRef } from "react";
import { ExecutionEngine } from "@algoviz/core/engine/services/ExecutionEngine";
import { engineEventBus } from "@algoviz/core/events/EngineEventBus";
import type { Step } from "@algoviz/core/models/Step";
import type { EngineCommand } from "@algoviz/core/engine/commands/EngineCommand";
import { usePlaybackStore } from "../store/usePlaybackStore";

export interface EngineHandle {
  isPlaying: boolean;
  currentIndex: number;
  steps: readonly Step[];
  currentStep: Step | undefined;
  speed: number;
  play(): void;
  pause(): void;
  next(): void;
  prev(): void;
  restart(): void;
  seek(index: number): void;
  setSpeed(speed: number): void;
}

export function useEngineBridge(steps: readonly Step[]): EngineHandle {
  const engineRef = useRef<ExecutionEngine | null>(null);
  const currentIndex = usePlaybackStore((s) => s.currentIndex);
  const status = usePlaybackStore((s) => s.status);
  const speed = usePlaybackStore((s) => s.speed);
  const setIndex = usePlaybackStore((s) => s.setIndex);
  const setStatus = usePlaybackStore((s) => s.setStatus);

  useEffect(() => {
    const engine = new ExecutionEngine(steps, engineEventBus);
    engineRef.current = engine;

    const offStep = engineEventBus.on("engine:stepChanged", ({ index }) => setIndex(index));
    const offPlay = engineEventBus.on("playback:play", () => setStatus("playing"));
    const offPause = engineEventBus.on("playback:pause", () => setStatus("paused"));
    const offComplete = engineEventBus.on("engine:complete", () => setStatus("complete"));
    const offBreak = engineEventBus.on("playback:breakpointHit", () => setStatus("paused"));

    return () => {
      offStep();
      offPlay();
      offPause();
      offComplete();
      offBreak();
      engine.destroy();
    };
  }, [steps, setIndex, setStatus]);

  const dispatch = (command: EngineCommand) => engineRef.current?.dispatch(command);

  return {
    isPlaying: status === "playing",
    currentIndex,
    steps,
    currentStep: steps[currentIndex],
    speed,
    play: () => dispatch({ type: "Play" }),
    pause: () => dispatch({ type: "Pause" }),
    next: () => dispatch({ type: "StepForward" }),
    prev: () => dispatch({ type: "StepBackward" }),
    restart: () => dispatch({ type: "Scrub", index: 0 }),
    seek: (index: number) => dispatch({ type: "Scrub", index }),
    setSpeed: (s: number) => dispatch({ type: "SetSpeed", speed: s }),
  };
}