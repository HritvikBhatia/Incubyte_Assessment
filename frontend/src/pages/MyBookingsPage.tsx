import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";
import type { Booking } from "../types";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { useToast } from "../components/Toast";
import {
    CalendarIcon,
    ClockIcon,
    MapPinIcon,
    TicketIcon,
    UsersIcon,
} from "../components/icons";
import {
    categoryStyle,
    currency,
    formatDate,
    formatShortDate,
    isPast,
} from "../lib/format";

function statusBadge(booking: Booking) {
    if (booking.status === "cancelled") {
        return "border-slate-400/25 bg-slate-400/10 text-slate-300";
    }
    return "border-emerald-400/30 bg-emerald-400/10 text-emerald-200";
}

export function MyBookingsPage() {
    const { push } = useToast();
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [refreshKey, setRefreshKey] = useState(0);
    const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);

    useEffect(() => {
        let active = true;
        setLoading(true);
        setError(null);
        api.myBookings()
            .then((data) => {
                if (active) {
                    setBookings(data);
                }
            })
            .catch((caught) => {
                if (active) {
                    setError(
                        caught instanceof Error ? caught.message : "Could not load your bookings.",
                    );
                }
            })
            .finally(() => {
                if (active) {
                    setLoading(false);
                }
            });
        return () => {
            active = false;
        };
    }, [refreshKey]);

    const handleCancel = async () => {
        if (!cancelTarget) {
            return;
        }
        const updated = await api.cancelBooking(cancelTarget._id);
        setBookings((current) =>
            current.map((booking) => (booking._id === updated._id ? updated : booking)),
        );
        push("Booking cancelled. Your seats are back on sale.");
    };

    const confirmed = bookings.filter((booking) => booking.status === "confirmed");
    const tickets = confirmed.reduce((sum, booking) => sum + booking.tickets, 0);
    const spend = confirmed.reduce((sum, booking) => sum + booking.totalPrice, 0);

    return (
        <div className="space-y-7">
            <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-indigo-300">
                        Your tickets
                    </p>
                    <h1 className="mt-1.5 text-3xl font-black tracking-tight text-white">
                        My bookings
                    </h1>
                    <p className="mt-1 text-sm text-slate-400">
                        Everything you've booked, all in one place.
                    </p>
                </div>
                <Link to="/" className="btn btn-ghost self-start sm:self-auto">
                    <TicketIcon className="h-4 w-4" />
                    Browse events
                </Link>
            </header>

            <div className="grid gap-3 sm:grid-cols-3">
                {[
                    { label: "Active bookings", value: confirmed.length.toString() },
                    { label: "Tickets held", value: tickets.toString() },
                    { label: "Total spent", value: currency.format(spend) },
                ].map((stat) => (
                    <div key={stat.label} className="card px-5 py-4">
                        <p className="text-xs uppercase tracking-wider text-slate-500">
                            {stat.label}
                        </p>
                        <p className="mt-1 text-2xl font-bold text-white">{stat.value}</p>
                    </div>
                ))}
            </div>

            {error ? (
                <div className="card flex flex-col items-center gap-3 px-6 py-12 text-center">
                    <p className="text-sm text-rose-200">{error}</p>
                    <button
                        type="button"
                        className="btn btn-ghost"
                        onClick={() => setRefreshKey((key) => key + 1)}
                    >
                        Try again
                    </button>
                </div>
            ) : loading ? (
                <div className="space-y-4">
                    {Array.from({ length: 3 }).map((_, index) => (
                        <div key={index} className="skeleton h-36" />
                    ))}
                </div>
            ) : bookings.length === 0 ? (
                <div className="card flex flex-col items-center px-6 py-16 text-center">
                    <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-indigo-300">
                        <TicketIcon className="h-6 w-6" />
                    </span>
                    <h2 className="mt-4 text-lg font-semibold text-white">No bookings yet</h2>
                    <p className="mt-1 max-w-sm text-sm text-slate-400">
                        Your future plans will show up here. Go find a show worth going out for.
                    </p>
                    <Link to="/" className="btn btn-primary mt-5">
                        Explore events
                    </Link>
                </div>
            ) : (
                <div className="space-y-4">
                    {bookings.map((booking) => {
                        const event = booking.event;
                        const canCancel =
                            booking.status === "confirmed" && !isPast(event.date);

                        return (
                            <article key={booking._id} className="card p-5">
                                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                                    <div className="min-w-0">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span className={`chip ${categoryStyle(event.category)}`}>
                                                {event.category}
                                            </span>
                                            <span className="chip border-white/10 bg-white/5 font-mono text-[0.68rem] text-slate-400">
                                                {event.code}
                                            </span>
                                            <span className={`chip capitalize ${statusBadge(booking)}`}>
                                                <span
                                                    className={`h-1.5 w-1.5 rounded-full ${
                                                        booking.status === "confirmed"
                                                            ? "bg-emerald-400"
                                                            : "bg-slate-400"
                                                    }`}
                                                />
                                                {booking.status}
                                            </span>
                                        </div>
                                        <h2 className="mt-2.5 truncate text-lg font-semibold text-white">
                                            {event.name}
                                        </h2>
                                        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-400">
                                            <span className="inline-flex items-center gap-1.5">
                                                <CalendarIcon className="h-4 w-4 text-indigo-300" />
                                                {formatDate(event.date)}
                                            </span>
                                            <span className="inline-flex items-center gap-1.5">
                                                <MapPinIcon className="h-4 w-4 text-fuchsia-300" />
                                                {event.venue}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="flex shrink-0 items-center gap-5 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 sm:flex-col sm:items-end sm:gap-1 sm:border-0 sm:bg-transparent sm:p-0">
                                        <div className="text-right">
                                            <p className="text-lg font-bold text-white">
                                                {currency.format(booking.totalPrice)}
                                            </p>
                                            <p className="text-xs text-slate-500">
                                                {currency.format(event.price)} / ticket
                                            </p>
                                        </div>
                                        <p className="inline-flex items-center gap-1.5 text-sm text-slate-300">
                                            <UsersIcon className="h-4 w-4 text-cyan-300" />
                                            {booking.tickets} ticket
                                            {booking.tickets === 1 ? "" : "s"}
                                        </p>
                                    </div>
                                </div>

                                <div className="mt-4 flex flex-col gap-3 border-t border-white/5 pt-4 sm:flex-row sm:items-center sm:justify-between">
                                    <p className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                                        <ClockIcon className="h-3.5 w-3.5" />
                                        Booked {formatShortDate(booking.bookedAt)}
                                        <span className="text-slate-700">·</span>
                                        <span className="font-mono">
                                            #{booking._id.slice(-6).toUpperCase()}
                                        </span>
                                    </p>

                                    {canCancel ? (
                                        <button
                                            type="button"
                                            className="btn btn-danger self-start !py-2 sm:self-auto"
                                            onClick={() => setCancelTarget(booking)}
                                        >
                                            Cancel booking
                                        </button>
                                    ) : (
                                        <p className="text-xs text-slate-500">
                                            {booking.status === "cancelled"
                                                ? "Cancelled — seats returned to the event."
                                                : "The event has started — cancellation closed."}
                                        </p>
                                    )}
                                </div>
                            </article>
                        );
                    })}
                </div>
            )}

            {cancelTarget ? (
                <ConfirmDialog
                    title="Cancel this booking?"
                    message={
                        <>
                            You're about to cancel{" "}
                            <span className="font-semibold text-white">
                                {cancelTarget.tickets} ticket
                                {cancelTarget.tickets === 1 ? "" : "s"}
                            </span>{" "}
                            for{" "}
                            <span className="font-semibold text-white">
                                {cancelTarget.event.name}
                            </span>
                            . Your seats go back on sale and this can't be undone.
                        </>
                    }
                    confirmLabel="Yes, cancel booking"
                    cancelLabel="Keep my tickets"
                    onConfirm={handleCancel}
                    onClose={() => setCancelTarget(null)}
                />
            ) : null}
        </div>
    );
}
