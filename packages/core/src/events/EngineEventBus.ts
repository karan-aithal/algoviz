import { EventBus } from "./EventBus";
import type { EventMap } from "./EventMap";

export class EngineEventBus extends EventBus<EventMap> {}

export const engineEventBus = new EngineEventBus();