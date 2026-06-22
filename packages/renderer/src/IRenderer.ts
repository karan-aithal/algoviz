import type { Scene } from "../../scene/src/models/Scene";


export interface IRenderer {
  render(scene: Scene): string;
}