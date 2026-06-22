export interface SourceLocation {
  readonly line: number;
  readonly column?: number;
  readonly frameId?: string;
}