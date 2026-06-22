import type { Step } from "../../models/Step";
import type { PlaybackState } from "../state/PlaybackState";
import type { EngineEventBus } from "../../events/EngineEventBus";

export interface EngineContext {
  readonly steps: readonly Step[];
  readonly state: PlaybackState;
  readonly bus: EngineEventBus;
}