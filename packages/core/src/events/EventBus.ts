import type { EventHandler } from "./EventHandler";

export class EventBus<TEvents extends Record<string, any>> {

    private handlers = new Map<
        keyof TEvents,
        Set<EventHandler<any>>
    >();

    on<K extends keyof TEvents>(
        event: K,
        handler: EventHandler<TEvents[K]>
    ): () => void {

        if (!this.handlers.has(event)) {
            this.handlers.set(event, new Set());
        }

        this.handlers.get(event)!.add(handler);

        return () => {
            this.handlers.get(event)?.delete(handler);
        };
    }

    emit<K extends keyof TEvents>(
        event: K,
        payload: TEvents[K]
    ): void {

        this.handlers
            .get(event)
            ?.forEach(handler => handler(payload));
    }
}