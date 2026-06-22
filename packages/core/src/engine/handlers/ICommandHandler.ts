import type { EngineContext } from "../context/EngineContext";

export interface ICommandHandler<TCommand> {
  readonly type: TCommand extends { type: infer T } ? T : never;
  handle(ctx: EngineContext, command: TCommand): void;
}