import type { PlaybackEventMap } from "./PlaybackEventMap";
import type { EngineEventMap } from "./EngineEventMap";
import type { AlgorithmEventMap } from "./AlgorithmEventMap";
import type { ErrorEventMap } from "./ErrorEventMap";

export type EventMap = PlaybackEventMap &
  EngineEventMap &
  AlgorithmEventMap &
  ErrorEventMap;

export type EventKey = keyof EventMap;
export type EventPayload<K extends EventKey> = EventMap[K];