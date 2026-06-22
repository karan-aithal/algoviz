import { CommandHandlerNotFoundError } from "@algoviz/shared";
import type { EngineCommand } from "../commands/EngineCommand";
import type { EngineContext } from "../context/EngineContext";
import type { ICommandHandler } from "../handlers/ICommandHandler";

export class CommandHandlerRegistry {
  private handlers = new Map<string, ICommandHandler<EngineCommand>>();

  register(handler: ICommandHandler<EngineCommand>): void {
    this.handlers.set(handler.type, handler);
  }

  dispatch(ctx: EngineContext, command: EngineCommand): void {
    const handler = this.handlers.get(command.type);
    if (!handler) throw new CommandHandlerNotFoundError(command.type);
    handler.handle(ctx, command);
  }
}