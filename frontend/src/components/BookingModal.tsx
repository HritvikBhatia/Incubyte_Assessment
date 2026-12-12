import { useEffect, useState, type FormEvent } from "react";
import { api } from "../api/client";
import { currency, formatLongDate } from "../lib/format";
import type { Booking, EventItem } from "../types";
import { useToast } from "./Toast";
import { Modal } from "./Modal";
import { MinusIcon, PlusIcon, TicketIcon } from "./icons";

interface BookingModalProps {
    event: EventItem;
    onClose: () => void;
    onBooked: (booking: Booking) => void;
}

export function BookingModal({ event, onClose, onBooked }: BookingModalProps) {
    const [tickets, setTickets] = useState(1);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const { push } = useToast();

    const max = event.seatsAvailable;

    useEffect(() => {
        setTickets(1);
        setError(null);
    }, [event._id]);

    const updateTickets = (next: number) => {
        if (!Number.isFinite(next)) {
            setTickets(1);
            return;
        }
        setTickets(Math.min(Math.max(Math.trunc(next), 1), Math.max(max, 1)));
    };

    const total = event.price * tickets;

    const handleSubmit = async (submitEvent: FormEvent) => {
        submitEvent.preventDefault();
        if (tickets < 1 || tickets > max) {
            setError(`Choose between 1 and ${max} ticket${max === 1 ? "" : "s"}.`);
            return;
        }

        setSubmitting(true);
        setError(null);
        try {
            const booking = await api.book(event._id, tickets);
            push(
                `Booked ${tickets} ticket${tickets === 1 ? "" : "s"} for ${event.name}.`,
                "success",
            );
            onBooked(booking);
            onClose();
        } catch (caught) {
            setError(caught instanceof Error ? caught.message : "Could not complete the booking.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <Modal
            title="Book your tickets"
            subtitle={event.name}
            onClose={onClose}
            size="md"
        >
            <form onSubmit={(submitEvent) => void handleSubmit(submitEvent)} className="space-y-5">
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-sm">
                    <p className="flex items-center gap-2 text-slate-300">
                        <TicketIcon className="h-4 w-4 text-indigo-300" />
                        {formatLongDate(event.date)}
                    </p>
                    <p className="mt-1.5 text-slate-500">{event.venue}</p>
                </div>

                <div>
                    <span className="label">Number of tickets</span>
                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            className="btn btn-ghost h-11 w-11 !p-0"
                            onClick={() => updateTickets(tickets - 1)}
                            disabled={tickets <= 1}
                            aria-label="Remove one ticket"
                        >
                            <MinusIcon className="h-4 w-4" />
                        </button>
                        <input
                            type="number"
                            min={1}
                            max={max}
                            value={tickets}
                            onChange={(changeEvent) =>
                                updateTickets(Number(changeEvent.target.value))
                            }
                            className="input h-11 w-20 text-center text-lg font-semibold"
                            aria-label="Ticket count"
                        />
                        <button
                            type="button"
                            className="btn btn-ghost h-11 w-11 !p-0"
                            onClick={() => updateTickets(tickets + 1)}
                            disabled={tickets >= max}
                            aria-label="Add one ticket"
                        >
                            <PlusIcon className="h-4 w-4" />
                        </button>
                        <span className="ml-auto text-xs text-slate-500">{max} available</span>
                    </div>
                </div>

                <div className="flex items-center justify-between rounded-2xl border border-indigo-400/20 bg-indigo-500/10 px-4 py-3">
                    <div>
                        <p className="text-xs uppercase tracking-wider text-indigo-200/70">Total</p>
                        <p className="text-2xl font-bold text-white">{currency.format(total)}</p>
                    </div>
                    <p className="text-right text-xs text-slate-400">
                        {tickets} × {currency.format(event.price)}
                    </p>
                </div>

                {error ? (
                    <p className="rounded-xl border border-rose-400/25 bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-200">
                        {error}
                    </p>
                ) : null}

                <div className="flex justify-end gap-2 pt-1">
                    <button type="button" className="btn btn-ghost" onClick={onClose}>
                        Cancel
                    </button>
                    <button type="submit" className="btn btn-primary" disabled={submitting || max < 1}>
                        {submitting ? "Booking…" : `Confirm · ${currency.format(total)}`}
                    </button>
                </div>
            </form>
        </Modal>
    );
}
