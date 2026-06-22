export class AlgorithmNotFoundError extends Error {
  constructor(name: string) {
    super(`AlgorithmNotFoundError: ${name}`);
    this.name = "AlgorithmNotFoundError";
  }
}

