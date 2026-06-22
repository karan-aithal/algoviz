export const Complexity = {
  O1: "O(1)",
  OLogN: "O(log n)",
  ON: "O(n)",
  ONLogN: "O(n log n)",
  ON2: "O(n^2)",
} as const;
export type Complexity = (typeof Complexity)[keyof typeof Complexity];

export const Language = {
  TS: "ts",
  CPP: "cpp",
} as const;
export type Language = (typeof Language)[keyof typeof Language];

export const Direction = {
  Forward: "forward",
  Backward: "backward",
} as const;
export type Direction = (typeof Direction)[keyof typeof Direction];