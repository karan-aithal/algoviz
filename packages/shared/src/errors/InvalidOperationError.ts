export class InvalidOperationError extends Error {
  constructor(reason: string) {
    super(`InvalidOperationError: ${reason}`);
    this.name = "InvalidOperationError";
  }
}

