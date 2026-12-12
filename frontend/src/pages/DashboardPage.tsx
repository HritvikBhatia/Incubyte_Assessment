import { useEffect, useState } from "react";
import { api } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { CATEGORIES } from "../lib/format";
import type { EventItem } from "../types";
import { BookingModal } from "../components/BookingModal";
import { EventCard } from "../components/EventCard";
import {
    FilterIcon,
    SearchIcon,
    SparklesIcon,
    TicketIcon,
    UsersIcon,
} from "../components/icons";

interface Filters {
    q: string;
    venue: string;
    category: string;
    dateFrom: string;
    dateTo: string;
    minPrice: string;
    maxPrice: string;
}

const EMPTY_FILTERS: Filters = {
    q: "",
    venue: "",
    category: "",
    dateFrom: "",
    dateTo: "",
    minPrice: "",
    maxPrice: "",
};

function SkeletonCard() {
    return <div className="skeleton h-[17.5rem]" />;
}

export function DashboardPage() {
    const { user } = useAuth();
    const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
    const [events, setEvents] = useState<EventItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [showFilters, setShowFilters] = useState(false);
    const [selected, setSelected] = useState<EventItem | null>(null);
    const [refreshKey, setRefreshKey] = useState(0);

    useEffect(() => {
        let active = true;
        const timer = window.setTimeout(async () => {
            setLoading(true);
            setError(null);
            try {
                const params = new URLSearchParams();
                if (filters.q.trim()) params.set("name", filters.q.trim());
                if (filters.venue.trim()) params.set("venue", filters.venue.trim());
                if (filters.category) params.set("category", filters.category);
                if (filters.dateFrom) params.set("dateFrom", filters.dateFrom);
                if (filters.dateTo) params.set("dateTo", filters.dateTo);
                if (filters.minPrice) params.set("minPrice", filters.minPrice);
                if (filters.maxPrice) params.set("maxPrice", filters.maxPrice);

                const data = params.toString()
                    ? await api.searchEvents(params)
                    : await api.listEvents();
                if (active) {
                    setEvents(data);
                }
            } catch (caught) {
                if (active) {
                    setError(caught instanceof Error ? caught.message : "Could not load events.");
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        }, 300);

        return () => {
            active = false;
            window.clearTimeout(timer);
        };
    }, [filters, refreshKey]);

    const setFilter = (key: keyof Filters, value: string) => {
        setFilters((current) => ({ ...current, [key]: value }));
    };

    const advancedCount = [
        filters.venue,
        filters.category,
        filters.dateFrom,
        filters.dateTo,
        filters.minPrice,
        filters.maxPrice,
    ].filter(Boolean).length;

    const searchActive = advancedCount > 0 || Boolean(filters.q.trim());
    const totalSeats = events.reduce((sum, event) => sum + event.seatsAvailable, 0);
    const categoryCount = new Set(events.map((event) => event.category)).size;

    return (
        <div className="space-y-8">
            <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03] px-5 py-8 shadow-2xl shadow-black/30 backdrop-blur-xl sm:px-8 sm:py-10">
                <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-indigo-600/20 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-fuchsia-600/15 blur-3xl" />

                <div className="relative">
                    <span className="chip border-fuchsia-400/25 bg-fuchsia-400/10 text-fuchsia-200">
                        <SparklesIcon className="h-3.5 w-3.5" />
                        Now showing
                    </span>
                    <h1 className="mt-4 max-w-2xl text-3xl font-black leading-tight tracking-tight text-white sm:text-4xl">
                        Hey {user?.name.split(" ")[0] ?? "there"}, find your next{" "}
                        <span className="text-gradient">great night out.</span>
                    </h1>
                    <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-400 sm:text-base">
                        Browse what's on, filter by what you love, and lock in your seats before
                        they're gone.
                    </p>

                    <form
                        className="mt-6 flex flex-col gap-2 sm:flex-row"
                        onSubmit={(submitEvent) => {
                            submitEvent.preventDefault();
                            setRefreshKey((key) => key + 1);
                        }}
                    >
                        <div className="relative flex-1">
                            <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-slate-500" />
                            <input
                                type="search"
                                value={filters.q}
                                onChange={(changeEvent) => setFilter("q", changeEvent.target.value)}
                                placeholder="Search events by name…"
                                className="input h-12 pl-11"
                                aria-label="Search events by name"
                            />
                        </div>
                        <button type="submit" className="btn btn-primary h-12 px-6">
                            <SearchIcon className="h-4 w-4" />
                            Search
                        </button>
                        <button
                            type="button"
                            onClick={() => setShowFilters((open) => !open)}
                            className={`btn btn-ghost h-12 px-4 ${
                                showFilters ? "!border-indigo-400/50 !bg-indigo-500/15" : ""
                            }`}
                            aria-expanded={showFilters}
                        >
                            <FilterIcon className="h-4 w-4" />
                            Filters
                            {advancedCount > 0 ? (
                                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-indigo-500 px-1.5 text-[0.65rem] font-bold text-white">
                                    {advancedCount}
                                </span>
                            ) : null}
                        </button>
                    </form>

                    <div className="mt-4 flex flex-wrap gap-2">
                        {["", ...CATEGORIES].map((category) => {
                            const selectedCategory = filters.category === category;
                            return (
                                <button
                                    key={category || "all"}
                                    type="button"
                                    onClick={() => setFilter("category", category)}
                                    className={`chip capitalize transition ${
                                        selectedCategory
                                            ? "border-indigo-400/60 bg-indigo-500/20 text-indigo-100"
                                            : "border-white/10 bg-white/5 text-slate-400 hover:border-white/20 hover:text-white"
                                    }`}
                                >
                                    {category || "All events"}
                                </button>
                            );
                        })}
                    </div>

                    {showFilters ? (
                        <div className="mt-5 grid gap-3 rounded-2xl border border-white/10 bg-black/20 p-4 sm:grid-cols-2 lg:grid-cols-3">
                            <div>
                                <label htmlFor="filter-venue" className="label">
                                    Venue
                                </label>
                                <input
                                    id="filter-venue"
                                    value={filters.venue}
                                    onChange={(changeEvent) =>
                                        setFilter("venue", changeEvent.target.value)
                                    }
                                    className="input"
                                    placeholder="e.g. Arena"
                                />
                            </div>
                            <div>
                                <label htmlFor="filter-category" className="label">
                                    Category
                                </label>
                                <select
                                    id="filter-category"
                                    value={filters.category}
                                    onChange={(changeEvent) =>
                                        setFilter("category", changeEvent.target.value)
                                    }
                                    className="input capitalize"
                                >
                                    <option value="">Any category</option>
                                    {CATEGORIES.map((category) => (
                                        <option key={category} value={category}>
                                            {category}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label htmlFor="filter-from" className="label">
                                    From date
                                </label>
                                <input
                                    id="filter-from"
                                    type="date"
                                    value={filters.dateFrom}
                                    onChange={(changeEvent) =>
                                        setFilter("dateFrom", changeEvent.target.value)
                                    }
                                    className="input"
                                />
                            </div>
                            <div>
                                <label htmlFor="filter-to" className="label">
                                    To date
                                </label>
                                <input
                                    id="filter-to"
                                    type="date"
                                    value={filters.dateTo}
                                    onChange={(changeEvent) =>
                                        setFilter("dateTo", changeEvent.target.value)
                                    }
                                    className="input"
                                />
                            </div>
                            <div>
                                <label htmlFor="filter-min" className="label">
                                    Min price
                                </label>
                                <input
                                    id="filter-min"
                                    type="number"
                                    min={0}
                                    value={filters.minPrice}
                                    onChange={(changeEvent) =>
                                        setFilter("minPrice", changeEvent.target.value)
                                    }
                                    className="input"
                                    placeholder="0"
                                />
                            </div>
                            <div>
                                <label htmlFor="filter-max" className="label">
                                    Max price
                                </label>
                                <input
                                    id="filter-max"
                                    type="number"
                                    min={0}
                                    value={filters.maxPrice}
                                    onChange={(changeEvent) =>
                                        setFilter("maxPrice", changeEvent.target.value)
                                    }
                                    className="input"
                                    placeholder="Any"
                                />
                            </div>
                            <div className="flex items-end sm:col-span-2 lg:col-span-3">
                                <button
                                    type="button"
                                    className="btn btn-ghost"
                                    onClick={() => setFilters(EMPTY_FILTERS)}
                                >
                                    Clear all filters
                                </button>
                            </div>
                        </div>
                    ) : null}

                    <div className="mt-6 flex flex-wrap gap-2 text-xs text-slate-400">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1.5">
                            <TicketIcon className="h-3.5 w-3.5 text-indigo-300" />
                            {events.length} event{events.length === 1 ? "" : "s"}
                        </span>
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1.5">
                            <UsersIcon className="h-3.5 w-3.5 text-cyan-300" />
                            {totalSeats.toLocaleString()} seats open
                        </span>
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1.5">
                            <SparklesIcon className="h-3.5 w-3.5 text-fuchsia-300" />
                            {categoryCount} {categoryCount === 1 ? "category" : "categories"}
                        </span>
                    </div>
                </div>
            </section>

            <section>
                <div className="mb-4 flex items-end justify-between gap-3">
                    <div>
                        <h2 className="text-xl font-bold text-white">
                            {searchActive ? "Search results" : "Upcoming events"}
                        </h2>
                        <p className="mt-0.5 text-sm text-slate-500">
                            {loading
                                ? "Looking for the good stuff…"
                                : `${events.length} result${events.length === 1 ? "" : "s"}`}
                        </p>
                    </div>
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
                    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {Array.from({ length: 6 }).map((_, index) => (
                            <SkeletonCard key={index} />
                        ))}
                    </div>
                ) : events.length === 0 ? (
                    <div className="card flex flex-col items-center px-6 py-14 text-center">
                        <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-indigo-300">
                            <SearchIcon className="h-6 w-6" />
                        </span>
                        <h3 className="mt-4 text-lg font-semibold text-white">No events found</h3>
                        <p className="mt-1 max-w-sm text-sm text-slate-400">
                            Nothing matches those filters yet. Try a different search or clear
                            them to see everything that's coming up.
                        </p>
                        <button
                            type="button"
                            className="btn btn-ghost mt-5"
                            onClick={() => setFilters(EMPTY_FILTERS)}
                        >
                            Clear filters
                        </button>
                    </div>
                ) : (
                    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {events.map((event) => (
                            <EventCard key={event._id} event={event} onBook={setSelected} />
                        ))}
                    </div>
                )}
            </section>

            {selected ? (
                <BookingModal
                    event={selected}
                    onClose={() => setSelected(null)}
                    onBooked={() => setRefreshKey((key) => key + 1)}
                />
            ) : null}
        </div>
    );
}
