import type { PlaybackState } from "../state/PlaybackState";
import { createInitialPlaybackState } from "../state/PlaybackState";
import type { Step } from "../../models/Step";
import type { EngineEventBus } from "../../events/EngineEventBus";
import type { EngineContext } from "../context/EngineContext";
import type { EngineCommand } from "../commands/EngineCommand";

function emitStep(ctx: EngineContext): void {
  const step = ctx.steps[ctx.state.currentIndex];
  if (!step) return;
  ctx.bus.emit("engine:stepChanged", { step, index: ctx.state.currentIndex });
  if (step.isBreakpoint) {
    ctx.bus.emit("playback:breakpointHit", { stepIndex: ctx.state.currentIndex });
    ctx.state.status = "paused";
  }
}

const STEP_INTERVAL_MS = 600;

type RafScheduler = (cb: (t: number) => void) => number;
type RafCanceler = (handle: number) => void;

export interface ExecutionEngineDeps {
  scheduleFrame?: RafScheduler;
  cancelFrame?: RafCanceler;
}

export class ExecutionEngine {
  private ctx: EngineContext;
  private rafHandle: number | null = null;
  private lastTime = 0;
  private accumulator = 0;

  private readonly scheduleFrame: RafScheduler;
  private readonly cancelFrame: RafCanceler;

  constructor(
    steps: readonly Step[],
    bus: EngineEventBus,
    deps: ExecutionEngineDeps = {}
  ) {
    const state: PlaybackState = createInitialPlaybackState();
    this.ctx = { steps, state, bus };

    this.scheduleFrame =
      deps.scheduleFrame ??
      ((cb) => window.setTimeout(() => cb(performance.now()), 16) as unknown as number);
    this.cancelFrame =
      deps.cancelFrame ??
      ((h) => window.clearTimeout(h as unknown as ReturnType<typeof setTimeout>));
  }

  dispatch(command: EngineCommand): void {
    const ctx = this.ctx;
    switch (command.type) {
      case "Play":
        ctx.state.status = "playing";
        ctx.bus.emit("playback:play", {});
        this.startLoop();
        break;
      case "Pause":
        ctx.state.status = "paused";
        ctx.bus.emit("playback:pause", {});
        this.stopLoop();
        break;
      case "StepForward":
        if (ctx.state.currentIndex >= ctx.steps.length - 1) {
          ctx.state.status = "complete";
          ctx.bus.emit("engine:complete", {});
          break;
        }
        ctx.state.currentIndex++;
        emitStep(ctx);
        ctx.bus.emit("playback:stepForward", {});
        break;
      case "StepBackward":
        if (ctx.state.currentIndex <= 0) break;
        ctx.state.currentIndex--;
        emitStep(ctx);
        ctx.bus.emit("playback:stepBackward", {});
        break;
      case "Scrub": {
        const clamped = Math.max(0, Math.min(command.index, ctx.steps.length - 1));
        ctx.state.currentIndex = clamped;
        emitStep(ctx);
        ctx.bus.emit("playback:scrub", { stepIndex: clamped });
        break;
      }
      case "SetSpeed":
        ctx.state.speed = command.speed;
        ctx.bus.emit("playback:speedChanged", { speed: command.speed });
        break;
    }
  }

  getState(): Readonly<PlaybackState> {
    return this.ctx.state;
  }

  private startLoop(): void {
    if (this.rafHandle !== null) return;
    this.lastTime = performance.now();
    this.accumulator = 0;
    const tick = (now: number) => {
      if (this.ctx.state.status !== "playing") {
        this.rafHandle = null;
        return;
      }
      const delta = now - this.lastTime;
      this.lastTime = now;
      this.accumulator += delta;
      const interval = STEP_INTERVAL_MS / this.ctx.state.speed;
      while (this.accumulator >= interval) {
        this.accumulator -= interval;
        this.dispatch({ type: "StepForward" });
        if (this.ctx.state.status !== "playing") break;
      }
      this.rafHandle = this.scheduleFrame(tick);
    };
    this.rafHandle = this.scheduleFrame(tick);
  }

  private stopLoop(): void {
    if (this.rafHandle !== null) {
      this.cancelFrame(this.rafHandle);
      this.rafHandle = null;
    }
  }

  destroy(): void {
    this.stopLoop();
  }
}