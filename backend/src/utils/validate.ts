import { HttpError } from "./errors.js";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function asString(value: unknown, field: string): string {
    if (typeof value !== "string" || value.trim().length === 0) {
        throw new HttpError(400, `${field} is required`);
    }
    return value.trim();
}

export function asEmail(value: unknown): string {
    const email = asString(value, "email").toLowerCase();
    if (!EMAIL_PATTERN.test(email)) {
        throw new HttpError(400, "A valid email address is required");
    }
    return email;
}

export function asPassword(value: unknown): string {
    if (typeof value !== "string" || value.length < 6) {
        throw new HttpError(400, "Password must be at least 6 characters long");
    }
    return value;
}

export function asNumber(value: unknown, field: string, min = -Infinity): number {
    if (typeof value !== "number" || !Number.isFinite(value)) {
        throw new HttpError(400, `${field} must be a valid number`);
    }
    if (value < min) {
        throw new HttpError(400, `${field} must be at least ${min}`);
    }
    return value;
}

export function asInteger(value: unknown, field: string, min = -Infinity): number {
    const parsed = asNumber(value, field, min);
    if (!Number.isInteger(parsed)) {
        throw new HttpError(400, `${field} must be a whole number`);
    }
    return parsed;
}

export function asDate(value: unknown, field: string): Date {
    const date =
        typeof value === "string" || typeof value === "number"
            ? new Date(value)
            : new Date(Number.NaN);

    if (Number.isNaN(date.getTime())) {
        throw new HttpError(400, `${field} must be a valid date`);
    }
    return date;
}

/** Returns a string query parameter, or undefined when absent. */
export function queryString(value: unknown): string | undefined {
    return typeof value === "string" && value.trim().length > 0 ? value.trim() : undefined;
}

/** Escapes user input before it is embedded in a regular expression. */
export function escapeRegex(value: string): string {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
