import type { Step } from "../models/Step";

export interface EngineEventMap {
  "engine:stepChanged": { step: Step; index: number };
  "engine:complete": {};
  "engine:reset": {};
}