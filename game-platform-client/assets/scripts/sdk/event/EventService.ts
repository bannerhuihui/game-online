type EventCallback = (data?: unknown) => void;

export class EventService {
    private listeners = new Map<string, Set<EventCallback>>();

    on(eventName: string, callback: EventCallback): void {
        if (!this.listeners.has(eventName)) {
            this.listeners.set(eventName, new Set());
        }
        this.listeners.get(eventName)!.add(callback);
    }

    off(eventName: string, callback: EventCallback): void {
        this.listeners.get(eventName)?.delete(callback);
    }

    emit(eventName: string, data?: unknown): void {
        this.listeners.get(eventName)?.forEach((cb) => cb(data));
    }
}
