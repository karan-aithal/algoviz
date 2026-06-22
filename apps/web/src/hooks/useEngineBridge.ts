import { useEffect, useRef } from "react";
import { ExecutionEngine } from "@algoviz/core/engine/services/ExecutionEngine";
import { engineEventBus } from "@algoviz/core/events/EngineEventBus";
import type { Step } from "@algoviz/core/models/Step";
import { usePlaybackStore } from "../store/usePlaybackStore";

export function useEngineBridge(steps: readonly Step[]) {
  const engineRef = useRef<ExecutionEngine | null>(null);
  const setIndex = usePlaybackStore((s) => s.setIndex);
  const setStatus = usePlaybackStore((s) => s.setStatus);

  useEffect(() => {
    const engine = new ExecutionEngine(steps, engineEventBus);
    engineRef.current = engine;

    const offStep = engineEventBus.on("engine:stepChanged", ({ index }) => setIndex(index));
    const offComplete = engineEventBus.on("engine:complete", () => setStatus("complete"));
    const offBreak = engineEventBus.on("playback:breakpointHit", () => setStatus("paused"));

    return () => {
      offStep();
      offComplete();
      offBreak();
      engine.destroy();
    };
  }, [steps, setIndex, setStatus]);

  return engineRef;
}