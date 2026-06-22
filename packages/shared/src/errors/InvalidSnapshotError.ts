export class InvalidSnapshotError extends Error {
  constructor(reason: string) {
    super(`InvalidSnapshotError: ${reason}`);
    this.name = "InvalidSnapshotError";
  }
}

