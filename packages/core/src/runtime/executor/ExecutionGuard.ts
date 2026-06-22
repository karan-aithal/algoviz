export interface ExecutionGuardOptions {
  readonly maxSteps: number;
}

export class ExecutionAbortedError extends Error {
  constructor(reason: string) {
    super(`ExecutionAbortedError: ${reason}`);
    this.name = "ExecutionAbortedError";
  }
}

export class ExecutionGuard {
  private count = 0;
  private readonly options: ExecutionGuardOptions;

  constructor(options: ExecutionGuardOptions) {
    this.options = options;
  }

  tick(): void {
    this.count++;
    if (this.count > this.options.maxSteps) {
      throw new ExecutionAbortedError(`maxSteps exceeded: ${this.options.maxSteps}`);
    }
  }
}