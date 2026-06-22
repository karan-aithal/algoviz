export type HighlightKind = "compare" | "swap" | "sorted" | "active" | "error";

export interface Highlight {
  readonly targetId: string;
  readonly kind: HighlightKind;
}