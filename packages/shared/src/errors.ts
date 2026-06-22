export class AlgorithmNotFoundError extends Error {
  constructor(name: string) {
    super(`AlgorithmNotFoundError: ${name}`);
    this.name = "AlgorithmNotFoundError";
  }
}

export class InvalidOperationError extends Error {
  constructor(reason: string) {
    super(`InvalidOperationError: ${reason}`);
    this.name = "InvalidOperationError";
  }
}

export class InvalidSnapshotError extends Error {
  constructor(reason: string) {
    super(`InvalidSnapshotError: ${reason}`);
    this.name = "InvalidSnapshotError";
  }
}

export class CommandHandlerNotFoundError extends Error {
  constructor(commandType: string) {
    super(`CommandHandlerNotFoundError: ${commandType}`);
    this.name = "CommandHandlerNotFoundError";
  }
}