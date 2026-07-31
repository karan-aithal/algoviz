import { EventBus } from "./EventBus";
import type { EventMap } from "./EventMap";

export type EngineEventBus = EventBus<EventMap>;

export const engineEventBus: EngineEventBus = new EventBus<EventMap>();