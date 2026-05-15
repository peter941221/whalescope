import type {
    Whale,
    PricePoint,
    Stats,
    SSEEvent,
    SSEHeartbeatEvent,
    SSEInitEvent,
    SSEPriceEvent,
    SSEWhaleEvent,
} from "@/types";

export function isValidWhale(data: unknown): data is Whale {
    if (!data || typeof data !== "object") return false;
    const w = data as Record<string, unknown>;
    return (
        typeof w.time === "number" &&
        typeof w.value === "number" &&
        typeof w.price === "number" &&
        typeof w.amount === "number" &&
        typeof w.side === "string" &&
        ["LONG", "SHORT", "NEUTRAL"].includes(w.side as string) &&
        w.value > 0 &&
        w.price > 0 &&
        w.amount > 0 &&
        w.time > 0
    );
}

export function isValidPricePoint(data: unknown): data is PricePoint {
    if (!data || typeof data !== "object") return false;
    const p = data as Record<string, unknown>;
    return typeof p.time === "number" && typeof p.price === "number" && p.price > 0 && p.time > 0;
}

export function isValidStats(data: unknown): data is Stats {
    if (!data || typeof data !== "object") return false;
    const s = data as Record<string, unknown>;
    return (
        typeof s.whaleCount === "number" &&
        typeof s.whaleLongVolume === "number" &&
        typeof s.whaleShortVolume === "number" &&
        typeof s.biggestWhale === "number" &&
        typeof s.sentiment === "string" &&
        ["BULLISH", "BEARISH", "NEUTRAL"].includes(s.sentiment as string)
    );
}

export function isValidSSEInitEvent(data: unknown): data is SSEInitEvent {
    if (!data || typeof data !== "object") return false;
    const e = data as Record<string, unknown>;
    return (
        e.type === "init" &&
        isValidStats(e.stats) &&
        Array.isArray(e.whales) &&
        e.whales.every(isValidWhale) &&
        Array.isArray(e.priceHistory) &&
        e.priceHistory.every(isValidPricePoint)
    );
}

export function isValidSSEWhaleEvent(data: unknown): data is SSEWhaleEvent {
    if (!data || typeof data !== "object") return false;
    const e = data as Record<string, unknown>;
    return e.type === "whale" && isValidWhale(e.whale) && isValidStats(e.stats);
}

export function isValidSSEPriceEvent(data: unknown): data is SSEPriceEvent {
    if (!data || typeof data !== "object") return false;
    const e = data as Record<string, unknown>;
    return e.type === "price" && isValidPricePoint({ time: e.time, price: e.price });
}

export function isValidSSEHeartbeatEvent(data: unknown): data is SSEHeartbeatEvent {
    if (!data || typeof data !== "object") return false;
    const e = data as Record<string, unknown>;
    return e.type === "heartbeat" && typeof e.ts === "number" && e.ts > 0;
}

export function isValidSSEEvent(data: unknown): data is SSEEvent {
    return (
        isValidSSEInitEvent(data) ||
        isValidSSEWhaleEvent(data) ||
        isValidSSEPriceEvent(data) ||
        isValidSSEHeartbeatEvent(data)
    );
}

export function parseSSEData(rawData: string): SSEEvent | null {
    try {
        const parsed = JSON.parse(rawData);
        if (!isValidSSEEvent(parsed)) return null;
        return parsed as SSEEvent;
    } catch {
        return null;
    }
}
