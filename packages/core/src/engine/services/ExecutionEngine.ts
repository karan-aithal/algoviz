import type { PlaybackState } from "../state/PlaybackState";
import { createInitialPlaybackState } from "../state/PlaybackState";
import type { Step } from "../../models/Step";
import type { EngineEventBus } from "../../events/EngineEventBus";
import type { EngineContext } from "../context/EngineContext";
import { CommandHandlerRegistry } from "../registry/CommandHandlerRegistry";

import {
  PlayHandler,
  PauseHandler,
  StepForwardHandler,
  StepBackwardHandler,
  ScrubHandler,
  SetSpeedHandler,
} from "../handlers/CommandHandlers";
import type { EngineCommand } from "../commands/EngineCommand";

const STEP_INTERVAL_MS = 600;

type RafScheduler = (cb: (t: number) => void) => number;
type RafCanceler = (handle: number) => void;

export interface ExecutionEngineDeps {
  scheduleFrame?: RafScheduler;
  cancelFrame?: RafCanceler;
}

export class ExecutionEngine {
  private ctx: EngineContext;
  private registry = new CommandHandlerRegistry();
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
      (typeof requestAnimationFrame !== "undefined"
        ? requestAnimationFrame
        : (cb) => setTimeout(() => cb(performance.now()), 16) as unknown as number);
    this.cancelFrame =
      deps.cancelFrame ??
      (typeof cancelAnimationFrame !== "undefined"
        ? cancelAnimationFrame
        : (h) => clearTimeout(h as unknown as ReturnType<typeof setTimeout>));

    this.registry.register(new PlayHandler());
    this.registry.register(new PauseHandler());
    this.registry.register(new StepForwardHandler());
    this.registry.register(new StepBackwardHandler());
    this.registry.register(new ScrubHandler());
    this.registry.register(new SetSpeedHandler());
  }

  dispatch(command: EngineCommand): void {
    this.registry.dispatch(this.ctx, command);
    if (command.type === "Play") this.startLoop();
    if (command.type === "Pause") this.stopLoop();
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