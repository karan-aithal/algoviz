import { Complexity } from "@algoviz/shared";

export type SupportedDS = "array" | "stack" | "queue" | "hashmap" | "hashset";

export interface IAlgorithmDescriptor {
  readonly name: string;
  readonly complexity: {
    readonly time: Complexity;
    readonly space: Complexity;
  };
  readonly supportedDS: SupportedDS;
  readonly supportsRecursion: boolean;
}