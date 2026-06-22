import type { EngineContext } from "../context/EngineContext";
import type { ICommandHandler } from "./ICommandHandler";
import type {
  PlayCommand,
  PauseCommand,
  StepForwardCommand,
  StepBackwardCommand,
  ScrubCommand,
  SetSpeedCommand,
} from "../commands/EngineCommand";

function emitStep(ctx: EngineContext): void {
  const step = ctx.steps[ctx.state.currentIndex];
  if (!step) return;
  ctx.bus.emit("engine:stepChanged", { step, index: ctx.state.currentIndex });
  if (step.isBreakpoint) {
    ctx.bus.emit("playback:breakpointHit", { stepIndex: ctx.state.currentIndex });
    ctx.state.status = "paused";
  }
}

export class PlayHandler implements ICommandHandler<PlayCommand> {
  readonly type = "Play" as const;
  handle(ctx: EngineContext, _cmd: PlayCommand): void {
    ctx.state.status = "playing";
    ctx.bus.emit("playback:play", {});
  }
}

export class PauseHandler implements ICommandHandler<PauseCommand> {
  readonly type = "Pause" as const;
  handle(ctx: EngineContext, _cmd: PauseCommand): void {
    ctx.state.status = "paused";
    ctx.bus.emit("playback:pause", {});
  }
}

export class StepForwardHandler implements ICommandHandler<StepForwardCommand> {
  readonly type = "StepForward" as const;
  handle(ctx: EngineContext, _cmd: StepForwardCommand): void {
    if (ctx.state.currentIndex >= ctx.steps.length - 1) {
      ctx.state.status = "complete";
      ctx.bus.emit("engine:complete", {});
      return;
    }
    ctx.state.currentIndex++;
    emitStep(ctx);
    ctx.bus.emit("playback:stepForward", {});
  }
}

export class StepBackwardHandler implements ICommandHandler<StepBackwardCommand> {
  readonly type = "StepBackward" as const;
  handle(ctx: EngineContext, _cmd: StepBackwardCommand): void {
    if (ctx.state.currentIndex <= 0) return;
    ctx.state.currentIndex--;
    emitStep(ctx);
    ctx.bus.emit("playback:stepBackward", {});
  }
}

export class ScrubHandler implements ICommandHandler<ScrubCommand> {
  readonly type = "Scrub" as const;
  handle(ctx: EngineContext, cmd: ScrubCommand): void {
    const clamped = Math.max(0, Math.min(cmd.index, ctx.steps.length - 1));
    ctx.state.currentIndex = clamped;
    emitStep(ctx);
    ctx.bus.emit("playback:scrub", { stepIndex: clamped });
  }
}

export class SetSpeedHandler implements ICommandHandler<SetSpeedCommand> {
  readonly type = "SetSpeed" as const;
  handle(ctx: EngineContext, cmd: SetSpeedCommand): void {
    ctx.state.speed = cmd.speed;
    ctx.bus.emit("playback:speedChanged", { speed: cmd.speed });
  }
}