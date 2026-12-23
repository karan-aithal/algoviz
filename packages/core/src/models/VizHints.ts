export type PointerRole = "left" | "right" | "i" | "j" | "k" | "slow" | "fast" | "mid";
export type CaptionKind = "info" | "expand" | "shrink" | "hit" | "miss" | "error";

export interface WindowRegion {
  readonly kind: "window";
  readonly target: string;        // array/string name ("array" = primary dsSnapshot)
  readonly fromIndex: number;
  readonly toIndex: number;       // inclusive
  readonly dimOutside: boolean;
}

export interface WidgetHint {
  readonly target: string;        // variable name in existing data channels
  readonly kind: "freqmap" | "set" | "deque" | "trace" | "chart" | "board";
  readonly needTarget?: string;
  readonly overlays?: readonly { kind: "area" | "level"; fromIndex: number; toIndex: number; value: number }[];
  readonly items?: readonly { text: string; emphasis?: boolean }[];
  readonly boxSize?: number;
}

export interface VizHints {
  readonly version: 1;
  readonly headerText?: string;
  readonly captionKind?: CaptionKind;
  readonly regions?: readonly WindowRegion[];
  readonly aggregates?: Readonly<Record<string, string | number>>;
  readonly pointerRoles?: Readonly<Record<string, PointerRole>>;
  readonly widgets?: readonly WidgetHint[];
  /** index variables drawn under the characters of the string `target` */
  readonly cursors?: { readonly target: string; readonly names: readonly string[] };
}
