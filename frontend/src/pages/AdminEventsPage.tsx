import { useEffect, useState, type FormEvent } from "react";
import { api } from "../api/client";
import type { EventItem } from "../types";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { Modal } from "../components/Modal";
import { useToast } from "../components/Toast";
import {
    AlertIcon,
    CalendarIcon,
    MapPinIcon,
    PencilIcon,
    PlusIcon,
    ShieldIcon,
    TrashIcon,
    UsersIcon,
} from "../components/icons";
import {
    CATEGORIES,
    categoryStyle,
    currency,
    defaultEventDate,
    formatDate,
    toDatetimeLocal,
} from "../lib/format";

interface EventFormState {
    code: string;
    name: string;
    venue: string;
    category: string;
    date: string;
    price: string;
    seatsAvailable: string;
}

function EventFormModal({
    event,
    onClose,
    onSaved,
}: {
    event?: EventItem;
    onClose: () => void;
    onSaved: () => void;
}) {
    const { push } = useToast();
    const [form, setForm] = useState<EventFormState>({
        code: event?.code ?? "",
        name: event?.name ?? "",
        venue: event?.venue ?? "",
        category: event?.category ?? "concert",
        date: event ? toDatetimeLocal(event.date) : defaultEventDate(),
        price: event ? String(event.price) : "50",
        seatsAvailable: event ? String(event.seatsAvailable) : "100",
    });
    const [error, setError] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);

    const setField = (key: keyof EventFormState, value: string) => {
        setForm((current) => ({ ...current, [key]: value }));
    };

    const handleSubmit = async (submitEvent: FormEvent) => {
        submitEvent.preventDefault();
        const price = Number(form.price);
        const seats = Number(form.seatsAvailable);
        const date = new Date(form.date);

        if (!form.code.trim() || !form.name.trim() || !form.venue.trim()) {
            setError("Code, name and venue are required.");
            return;
        }
        if (Number.isNaN(date.getTime())) {
            setError("Choose a valid date and time.");
            return;
        }
        if (!Number.isFinite(price) || price < 0) {
            setError("Price must be a number greater than or equal to 0.");
            return;
        }
        if (!Number.isInteger(seats) || seats < 0) {
            setError("Seats must be a whole number of at least 0.");
            return;
        }

        const payload = {
            code: form.code.trim(),
            name: form.name.trim(),
            venue: form.venue.trim(),
            category: form.category.trim() || "concert",
            date: date.toISOString(),
            price,
            seatsAvailable: seats,
        };

        setBusy(true);
        setError(null);
        try {
            if (event) {
                await api.updateEvent(event._id, payload);
                push("Event updated.");
            } else {
                await api.createEvent(payload);
                push("Event created. It's live on the dashboard.");
            }
            onSaved();
            onClose();
        } catch (caught) {
            setError(caught instanceof Error ? caught.message : "Could not save the event.");
        } finally {
            setBusy(false);
        }
    };

    return (
        <Modal
            title={event ? "Edit event" : "Create an event"}
            subtitle={event ? event.code : "Publish a new show to the dashboard"}
            onClose={onClose}
            size="lg"
        >
            <form onSubmit={(submitEvent) => void handleSubmit(submitEvent)} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                        <label htmlFor="event-code" className="label">
                            Event code
                        </label>
                        <input
                            id="event-code"
                            value={form.code}
                            onChange={(changeEvent) => setField("code", changeEvent.target.value)}
                            className="input font-mono uppercase"
                            placeholder="SUMMER-2026"
                        />
                    </div>
                    <div>
                        <label htmlFor="event-category" className="label">
                            Category
                        </label>
                        <input
                            id="event-category"
                            list="event-categories"
                            value={form.category}
                            onChange={(changeEvent) =>
                                setField("category", changeEvent.target.value)
                            }
                            className="input"
                            placeholder="concert, conference, sports, theatre…"
                        />
                        <datalist id="event-categories">
                            {CATEGORIES.map((category) => (
                                <option key={category} value={category} />
                            ))}
                        </datalist>
                    </div>
                </div>

                <div>
                    <label htmlFor="event-name" className="label">
                        Event name
                    </label>
                    <input
                        id="event-name"
                        value={form.name}
                        onChange={(changeEvent) => setField("name", changeEvent.target.value)}
                        className="input"
                        placeholder="Midnight Jazz at the Blue Room"
                    />
                </div>

                <div>
                    <label htmlFor="event-venue" className="label">
                        Venue
                    </label>
                    <input
                        id="event-venue"
                        value={form.venue}
                        onChange={(changeEvent) => setField("venue", changeEvent.target.value)}
                        className="input"
                        placeholder="Blue Room, 12 Main Street"
                    />
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                    <div className="sm:col-span-2">
                        <label htmlFor="event-date" className="label">
                            Date &amp; time
                        </label>
                        <input
                            id="event-date"
                            type="datetime-local"
                            value={form.date}
                            onChange={(changeEvent) => setField("date", changeEvent.target.value)}
                            className="input"
                        />
                    </div>
                    <div>
                        <label htmlFor="event-price" className="label">
                            Price (USD)
                        </label>
                        <input
                            id="event-price"
                            type="number"
                            min={0}
                            step="0.01"
                            value={form.price}
                            onChange={(changeEvent) => setField("price", changeEvent.target.value)}
                            className="input"
                        />
                    </div>
                </div>

                <div className="sm:w-1/3">
                    <label htmlFor="event-seats" className="label">
                        Seats available
                    </label>
                    <input
                        id="event-seats"
                        type="number"
                        min={0}
                        step={1}
                        value={form.seatsAvailable}
                        onChange={(changeEvent) =>
                            setField("seatsAvailable", changeEvent.target.value)
                        }
                        className="input"
                    />
                </div>

                {error ? (
                    <p className="flex items-start gap-2 rounded-xl border border-rose-400/25 bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-200">
                        <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
                        {error}
                    </p>
                ) : null}

                <div className="flex justify-end gap-2 pt-1">
                    <button type="button" className="btn btn-ghost" onClick={onClose}>
                        Cancel
                    </button>
                    <button type="submit" className="btn btn-primary" disabled={busy}>
                        {busy ? "Saving…" : event ? "Save changes" : "Create event"}
                    </button>
                </div>
            </form>
        </Modal>
    );
}

function AddSeatsModal({
    event,
    onClose,
    onSaved,
}: {
    event: EventItem;
    onClose: () => void;
    onSaved: () => void;
}) {
    const { push } = useToast();
    const [seats, setSeats] = useState("10");
    const [error, setError] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);

    const handleSubmit = async (submitEvent: FormEvent) => {
        submitEvent.preventDefault();
        const amount = Number(seats);
        if (!Number.isInteger(amount) || amount < 1) {
            setError("Enter a whole number of at least 1.");
            return;
        }

        setBusy(true);
        setError(null);
        try {
            await api.addSeats(event._id, amount);
            push(`Added ${amount} seats to ${event.name}.`);
            onSaved();
            onClose();
        } catch (caught) {
            setError(caught instanceof Error ? caught.message : "Could not add seats.");
        } finally {
            setBusy(false);
        }
    };

    return (
        <Modal
            title="Add seats"
            subtitle={`${event.name} · ${event.seatsAvailable} currently available`}
            onClose={onClose}
        >
            <form onSubmit={(submitEvent) => void handleSubmit(submitEvent)} className="space-y-4">
                <div>
                    <label htmlFor="seat-amount" className="label">
                        Seats to add
                    </label>
                    <input
                        id="seat-amount"
                        type="number"
                        min={1}
                        step={1}
                        value={seats}
                        onChange={(changeEvent) => setSeats(changeEvent.target.value)}
                        className="input"
                    />
                </div>
                <div className="flex flex-wrap gap-2">
                    {[10, 25, 50, 100].map((amount) => (
                        <button
                            key={amount}
                            type="button"
                            className="chip border-white/10 bg-white/5 text-slate-300 transition hover:border-indigo-400/40 hover:text-white"
                            onClick={() => setSeats(String(amount))}
                        >
                            +{amount}
                        </button>
                    ))}
                </div>

                {error ? (
                    <p className="flex items-start gap-2 rounded-xl border border-rose-400/25 bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-200">
                        <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
                        {error}
                    </p>
                ) : null}

                <div className="flex justify-end gap-2">
                    <button type="button" className="btn btn-ghost" onClick={onClose}>
                        Cancel
                    </button>
                    <button type="submit" className="btn btn-primary" disabled={busy}>
                        {busy ? "Adding…" : "Add seats"}
                    </button>
                </div>
            </form>
        </Modal>
    );
}

function RowActions({
    event,
    onSeats,
    onEdit,
    onDelete,
}: {
    event: EventItem;
    onSeats: (event: EventItem) => void;
    onEdit: (event: EventItem) => void;
    onDelete: (event: EventItem) => void;
}) {
    return (
        <div className="flex items-center gap-1.5">
            <button
                type="button"
                className="btn btn-ghost !px-2.5 !py-2"
                onClick={() => onSeats(event)}
                aria-label={`Add seats to ${event.name}`}
                title="Add seats"
            >
                <PlusIcon className="h-4 w-4" />
            </button>
            <button
                type="button"
                className="btn btn-ghost !px-2.5 !py-2"
                onClick={() => onEdit(event)}
                aria-label={`Edit ${event.name}`}
                title="Edit event"
            >
                <PencilIcon className="h-4 w-4" />
            </button>
            <button
                type="button"
                className="btn btn-danger !px-2.5 !py-2"
                onClick={() => onDelete(event)}
                aria-label={`Delete ${event.name}`}
                title="Delete event"
            >
                <TrashIcon className="h-4 w-4" />
            </button>
        </div>
    );
}

export function AdminEventsPage() {
    const { push } = useToast();
    const [events, setEvents] = useState<EventItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [refreshKey, setRefreshKey] = useState(0);
    const [formTarget, setFormTarget] = useState<{ event?: EventItem } | null>(null);
    const [seatsTarget, setSeatsTarget] = useState<EventItem | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<EventItem | null>(null);

    useEffect(() => {
        let active = true;
        setLoading(true);
        setError(null);
        api.listEvents()
            .then((data) => {
                if (active) {
                    setEvents(data);
                }
            })
            .catch((caught) => {
                if (active) {
                    setError(caught instanceof Error ? caught.message : "Could not load events.");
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

    const refresh = () => setRefreshKey((key) => key + 1);

    const handleDelete = async () => {
        if (!deleteTarget) {
            return;
        }
        await api.deleteEvent(deleteTarget._id);
        push(`${deleteTarget.name} deleted.`);
        refresh();
    };

    const totalSeats = events.reduce((sum, event) => sum + event.seatsAvailable, 0);

    return (
        <div className="space-y-7">
            <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-fuchsia-300">
                        <ShieldIcon className="h-3.5 w-3.5" /> Admin
                    </p>
                    <h1 className="mt-1.5 text-3xl font-black tracking-tight text-white">
                        Manage events
                    </h1>
                    <p className="mt-1 text-sm text-slate-400">
                        Create shows, adjust capacity, and keep the lineup fresh.
                    </p>
                </div>
                <button
                    type="button"
                    className="btn btn-primary self-start sm:self-auto"
                    onClick={() => setFormTarget({})}
                >
                    <PlusIcon className="h-4 w-4" />
                    New event
                </button>
            </header>

            <div className="grid gap-3 sm:grid-cols-3">
                {[
                    { label: "Upcoming events", value: events.length.toString() },
                    { label: "Seats available", value: totalSeats.toLocaleString() },
                    { label: "Categories", value: new Set(events.map((e) => e.category)).size.toString() },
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
                    <button type="button" className="btn btn-ghost" onClick={refresh}>
                        Try again
                    </button>
                </div>
            ) : loading ? (
                <div className="space-y-3">
                    {Array.from({ length: 4 }).map((_, index) => (
                        <div key={index} className="skeleton h-20" />
                    ))}
                </div>
            ) : events.length === 0 ? (
                <div className="card flex flex-col items-center px-6 py-16 text-center">
                    <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-fuchsia-300">
                        <CalendarIcon className="h-6 w-6" />
                    </span>
                    <h2 className="mt-4 text-lg font-semibold text-white">No events yet</h2>
                    <p className="mt-1 max-w-sm text-sm text-slate-400">
                        Create your first event and it will appear on everyone's dashboard.
                    </p>
                    <button
                        type="button"
                        className="btn btn-primary mt-5"
                        onClick={() => setFormTarget({})}
                    >
                        <PlusIcon className="h-4 w-4" />
                        Create an event
                    </button>
                </div>
            ) : (
                <>
                    <div className="card hidden overflow-hidden md:block">
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[48rem] text-left text-sm">
                                <thead className="border-b border-white/5 text-xs uppercase tracking-wider text-slate-500">
                                    <tr>
                                        <th className="px-5 py-3.5 font-medium">Event</th>
                                        <th className="px-5 py-3.5 font-medium">When</th>
                                        <th className="px-5 py-3.5 font-medium">Where</th>
                                        <th className="px-5 py-3.5 font-medium">Price</th>
                                        <th className="px-5 py-3.5 font-medium">Seats</th>
                                        <th className="px-5 py-3.5 text-right font-medium">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5">
                                    {events.map((event) => (
                                        <tr key={event._id} className="transition hover:bg-white/[0.03]">
                                            <td className="px-5 py-4">
                                                <p className="font-semibold text-white">{event.name}</p>
                                                <p className="mt-0.5 font-mono text-xs text-slate-500">
                                                    {event.code}
                                                </p>
                                            </td>
                                            <td className="whitespace-nowrap px-5 py-4 text-slate-300">
                                                {formatDate(event.date)}
                                            </td>
                                            <td className="px-5 py-4">
                                                <p className="max-w-[14rem] truncate text-slate-300">
                                                    {event.venue}
                                                </p>
                                                <span
                                                    className={`chip mt-1.5 ${categoryStyle(event.category)}`}
                                                >
                                                    {event.category}
                                                </span>
                                            </td>
                                            <td className="whitespace-nowrap px-5 py-4 text-slate-300">
                                                {currency.format(event.price)}
                                            </td>
                                            <td className="px-5 py-4">
                                                <span
                                                    className={`inline-flex items-center gap-1.5 ${
                                                        event.seatsAvailable === 0
                                                            ? "text-rose-300"
                                                            : "text-slate-300"
                                                    }`}
                                                >
                                                    <UsersIcon className="h-4 w-4 text-cyan-300" />
                                                    {event.seatsAvailable}
                                                </span>
                                            </td>
                                            <td className="px-5 py-4">
                                                <div className="flex justify-end">
                                                    <RowActions
                                                        event={event}
                                                        onSeats={setSeatsTarget}
                                                        onEdit={(target) => setFormTarget({ event: target })}
                                                        onDelete={setDeleteTarget}
                                                    />
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <div className="space-y-3 md:hidden">
                        {events.map((event) => (
                            <article key={event._id} className="card p-4">
                                <div className="flex items-start justify-between gap-3">
                                    <div className="min-w-0">
                                        <p className="truncate font-semibold text-white">
                                            {event.name}
                                        </p>
                                        <p className="mt-0.5 font-mono text-xs text-slate-500">
                                            {event.code}
                                        </p>
                                    </div>
                                    <span className={`chip ${categoryStyle(event.category)}`}>
                                        {event.category}
                                    </span>
                                </div>
                                <div className="mt-3 space-y-1.5 text-sm text-slate-400">
                                    <p className="flex items-center gap-1.5">
                                        <CalendarIcon className="h-4 w-4 text-indigo-300" />
                                        {formatDate(event.date)}
                                    </p>
                                    <p className="flex items-center gap-1.5">
                                        <MapPinIcon className="h-4 w-4 text-fuchsia-300" />
                                        <span className="truncate">{event.venue}</span>
                                    </p>
                                    <p className="flex items-center justify-between pt-1">
                                        <span className="inline-flex items-center gap-1.5">
                                            <UsersIcon className="h-4 w-4 text-cyan-300" />
                                            {event.seatsAvailable} seats
                                        </span>
                                        <span className="font-semibold text-white">
                                            {currency.format(event.price)}
                                        </span>
                                    </p>
                                </div>
                                <div className="mt-3 flex justify-end border-t border-white/5 pt-3">
                                    <RowActions
                                        event={event}
                                        onSeats={setSeatsTarget}
                                        onEdit={(target) => setFormTarget({ event: target })}
                                        onDelete={setDeleteTarget}
                                    />
                                </div>
                            </article>
                        ))}
                    </div>
                </>
            )}

            {formTarget ? (
                <EventFormModal
                    event={formTarget.event}
                    onClose={() => setFormTarget(null)}
                    onSaved={refresh}
                />
            ) : null}

            {seatsTarget ? (
                <AddSeatsModal
                    event={seatsTarget}
                    onClose={() => setSeatsTarget(null)}
                    onSaved={refresh}
                />
            ) : null}

            {deleteTarget ? (
                <ConfirmDialog
                    title="Delete this event?"
                    message={
                        <>
                            <span className="font-semibold text-white">{deleteTarget.name}</span>{" "}
                            will be removed from the dashboard, along with any bookings made for
                            it. This can't be undone.
                        </>
                    }
                    confirmLabel="Delete event"
                    cancelLabel="Keep event"
                    onConfirm={handleDelete}
                    onClose={() => setDeleteTarget(null)}
                />
            ) : null}
        </div>
    );
}
