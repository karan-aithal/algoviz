import type { SceneNode } from "../nodes/SceneNode";

export interface Scene {
  readonly nodes: readonly SceneNode[];
  readonly message: string;
}