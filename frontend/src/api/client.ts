import type {
    AuthResponse,
    Booking,
    EventItem,
    EventPayload,
    User,
} from "../types";

const DEFAULT_API_URL = "http://localhost:3000/api";

/**
 * Accepts the backend origin or the full API URL, with or without a trailing
 * slash, and always resolves to a base ending in `/api`. This avoids the
 * `POST /auth/login` (missing /api) and `/api//auth/login` (double slash)
 * cases that surface as an Express "Route not found" error.
 */
function normalizeApiBase(raw: string | undefined): string {
    const trimmed = (raw ?? DEFAULT_API_URL).trim().replace(/\/+$/, "");
    if (!trimmed) {
        return "/api";
    }
    return trimmed.endsWith("/api") ? trimmed : `${trimmed}/api`;
}

const API_BASE = normalizeApiBase(import.meta.env.VITE_API_URL as string | undefined);

const TOKEN_KEY = "encore.token";

export const tokenStore = {
    get(): string | null {
        return localStorage.getItem(TOKEN_KEY);
    },
    set(token: string): void {
        localStorage.setItem(TOKEN_KEY, token);
    },
    clear(): void {
        localStorage.removeItem(TOKEN_KEY);
    },
};

export class ApiError extends Error {
    constructor(
        public readonly status: number,
        message: string,
    ) {
        super(message);
        this.name = "ApiError";
    }
}

interface RequestOptions {
    method?: "GET" | "POST" | "PUT" | "DELETE";
    body?: unknown;
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
    const headers: Record<string, string> = {};
    if (options.body !== undefined) {
        headers["Content-Type"] = "application/json";
    }
    const token = tokenStore.get();
    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    let response: Response;
    try {
        response = await fetch(`${API_BASE}${path}`, {
            method: options.method ?? "GET",
            headers,
            body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
        });
    } catch {
        throw new ApiError(0, "Cannot reach the server. Is the backend running?");
    }

    const text = await response.text();
    let data: unknown = null;
    if (text) {
        try {
            data = JSON.parse(text);
        } catch {
            data = null;
        }
    }

    if (!response.ok) {
        const message =
            data !== null &&
            typeof data === "object" &&
            "message" in data &&
            typeof (data as { message: unknown }).message === "string"
                ? (data as { message: string }).message
                : `Request failed (${response.status})`;
        throw new ApiError(response.status, message);
    }

    return data as T;
}

export const api = {
    register(input: {
        name: string;
        email: string;
        password: string;
        role: "user" | "admin";
    }): Promise<AuthResponse> {
        return request<AuthResponse>("/auth/register", { method: "POST", body: input });
    },

    login(input: { email: string; password: string }): Promise<AuthResponse> {
        return request<AuthResponse>("/auth/login", { method: "POST", body: input });
    },

    me(): Promise<User> {
        return request<User>("/auth/me");
    },

    listEvents(): Promise<EventItem[]> {
        return request<EventItem[]>("/events");
    },

    searchEvents(params: URLSearchParams): Promise<EventItem[]> {
        return request<EventItem[]>(`/events/search?${params.toString()}`);
    },

    createEvent(payload: EventPayload): Promise<EventItem> {
        return request<EventItem>("/events", { method: "POST", body: payload });
    },

    updateEvent(id: string, payload: Partial<EventPayload>): Promise<EventItem> {
        return request<EventItem>(`/events/${id}`, { method: "PUT", body: payload });
    },

    deleteEvent(id: string): Promise<{ message: string; id: string }> {
        return request<{ message: string; id: string }>(`/events/${id}`, { method: "DELETE" });
    },

    addSeats(id: string, seats: number): Promise<EventItem> {
        return request<EventItem>(`/events/${id}/add-seats`, {
            method: "POST",
            body: { seats },
        });
    },

    book(id: string, tickets: number): Promise<Booking> {
        return request<Booking>(`/events/${id}/book`, {
            method: "POST",
            body: { tickets },
        });
    },

    myBookings(): Promise<Booking[]> {
        return request<Booking[]>("/bookings/me");
    },

    cancelBooking(id: string): Promise<Booking> {
        return request<Booking>(`/bookings/${id}/cancel`, { method: "POST" });
    },
};
