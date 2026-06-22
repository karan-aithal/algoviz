export class CommandHandlerNotFoundError extends Error {
  constructor(commandType: string) {
    super(`CommandHandlerNotFoundError: ${commandType}`);
    this.name = "CommandHandlerNotFoundError";
  }
}