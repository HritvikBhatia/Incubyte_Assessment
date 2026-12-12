export const CATEGORIES = ["concert", "conference", "sports", "theatre"] as const;

const dateFormatter = new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
});

const longDateFormatter = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
});

const shortDateFormatter = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
});

export const currency = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
});

export function formatDate(iso: string): string {
    return dateFormatter.format(new Date(iso));
}

export function formatLongDate(iso: string): string {
    return longDateFormatter.format(new Date(iso));
}

export function formatShortDate(iso: string): string {
    return shortDateFormatter.format(new Date(iso));
}

export function isPast(iso: string): boolean {
    return new Date(iso).getTime() <= Date.now();
}

export function daysUntil(iso: string): number {
    return Math.ceil((new Date(iso).getTime() - Date.now()) / (24 * 60 * 60 * 1000));
}

export function toDatetimeLocal(iso: string): string {
    const date = new Date(iso);
    const pad = (value: number) => String(value).padStart(2, "0");
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
        date.getHours(),
    )}:${pad(date.getMinutes())}`;
}

export function defaultEventDate(): string {
    const date = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    date.setMinutes(0, 0, 0);
    return toDatetimeLocal(date.toISOString());
}

export const CATEGORY_STYLES: Record<string, string> = {
    concert: "border-fuchsia-400/30 bg-fuchsia-400/10 text-fuchsia-200",
    conference: "border-indigo-400/30 bg-indigo-400/10 text-indigo-200",
    sports: "border-emerald-400/30 bg-emerald-400/10 text-emerald-200",
    theatre: "border-amber-400/30 bg-amber-400/10 text-amber-200",
};

export function categoryStyle(category: string): string {
    return CATEGORY_STYLES[category.toLowerCase()] ?? "border-white/15 bg-white/5 text-slate-300";
}

export function initials(name: string): string {
    return name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? "")
        .join("");
}
