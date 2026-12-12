import { categoryStyle, currency, formatDate, isPast } from "../lib/format";
import type { EventItem } from "../types";
import { ArrowRightIcon, CalendarIcon, MapPinIcon, UsersIcon } from "./icons";

interface EventCardProps {
    event: EventItem;
    onBook: (event: EventItem) => void;
}

export function EventCard({ event, onBook }: EventCardProps) {
    const soldOut = event.seatsAvailable <= 0;
    const started = isPast(event.date);
    const lowSeats = !soldOut && event.seatsAvailable <= 10;

    return (
        <article className="card group relative flex flex-col overflow-hidden p-5 transition duration-300 hover:-translate-y-1 hover:border-white/20 hover:shadow-indigo-950/40 animate-rise">
            <div className="pointer-events-none absolute -right-16 -top-20 h-48 w-48 rounded-full bg-gradient-to-br from-indigo-500/25 via-fuchsia-500/10 to-transparent blur-2xl transition duration-500 group-hover:from-indigo-500/40" />

            <div className="relative flex items-start justify-between gap-3">
                <span className={`chip ${categoryStyle(event.category)}`}>{event.category}</span>
                <span className="chip border-white/10 bg-white/5 font-mono text-[0.68rem] tracking-wider text-slate-400">
                    {event.code}
                </span>
            </div>

            <h3 className="relative mt-4 text-lg font-semibold leading-snug text-white">
                {event.name}
            </h3>

            <div className="relative mt-3 space-y-2 text-sm text-slate-400">
                <p className="flex items-start gap-2">
                    <CalendarIcon className="mt-0.5 h-4 w-4 shrink-0 text-indigo-300" />
                    <span>{formatDate(event.date)}</span>
                </p>
                <p className="flex items-start gap-2">
                    <MapPinIcon className="mt-0.5 h-4 w-4 shrink-0 text-fuchsia-300" />
                    <span className="truncate">{event.venue}</span>
                </p>
                <p className="flex items-start gap-2">
                    <UsersIcon className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300" />
                    <span className={lowSeats ? "text-amber-300" : undefined}>
                        {soldOut ? "Sold out" : `${event.seatsAvailable} seats left`}
                    </span>
                </p>
            </div>

            <div className="relative mt-auto flex items-end justify-between gap-3 border-t border-white/5 pt-4">
                <div>
                    <p className="text-xl font-bold text-white">{currency.format(event.price)}</p>
                    <p className="text-xs text-slate-500">per ticket</p>
                </div>
                <button
                    type="button"
                    className={started || soldOut ? "btn btn-ghost" : "btn btn-primary"}
                    disabled={started || soldOut}
                    onClick={() => onBook(event)}
                >
                    {started ? "Event started" : soldOut ? "Sold out" : "Book"}
                    {!started && !soldOut ? <ArrowRightIcon className="h-4 w-4" /> : null}
                </button>
            </div>
        </article>
    );
}
