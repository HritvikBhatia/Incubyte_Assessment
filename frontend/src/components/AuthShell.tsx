import type { ReactNode } from "react";
import { CalendarIcon, ShieldIcon, SparklesIcon, TicketIcon } from "./icons";
import { Brand } from "./Brand";

const highlights = [
    {
        icon: SparklesIcon,
        title: "Discover something new",
        copy: "Concerts, conferences, sports and theatre — curated in one place.",
    },
    {
        icon: CalendarIcon,
        title: "Book in seconds",
        copy: "Pick your seats, see the total, and you're done. No queues.",
    },
    {
        icon: ShieldIcon,
        title: "Plans change?",
        copy: "Cancel eligible bookings and your seats go straight back.",
    },
];

export function AuthShell({ children }: { children: ReactNode }) {
    return (
        <div className="relative flex min-h-screen flex-col overflow-hidden">
            <div className="pointer-events-none absolute -left-32 top-10 h-96 w-96 animate-float rounded-full bg-fuchsia-600/20 blur-3xl" />
            <div className="pointer-events-none absolute -right-24 bottom-0 h-[28rem] w-[28rem] animate-float rounded-full bg-indigo-600/20 blur-3xl [animation-delay:-7s]" />
            <div className="pointer-events-none absolute left-1/2 top-1/3 h-72 w-72 rounded-full bg-cyan-500/10 blur-3xl" />

            <div className="relative z-10 mx-auto grid w-full max-w-6xl flex-1 items-center gap-12 px-4 py-10 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8">
                <section className="hidden lg:block">
                    <Brand />
                    <h1 className="mt-8 text-5xl font-black leading-[1.05] tracking-tight text-white">
                        Every seat
                        <br />
                        tells a <span className="text-gradient">story.</span>
                    </h1>
                    <p className="mt-5 max-w-md text-base leading-relaxed text-slate-400">
                        Encore is your front-row pass to the city's best nights. Find an event,
                        grab your tickets, and make some memories.
                    </p>

                    <ul className="mt-10 space-y-5">
                        {highlights.map(({ icon: Icon, title, copy }) => (
                            <li key={title} className="flex items-start gap-3.5">
                                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-indigo-300">
                                    <Icon className="h-4.5 w-4.5" />
                                </span>
                                <div>
                                    <p className="text-sm font-semibold text-slate-100">{title}</p>
                                    <p className="mt-0.5 text-sm text-slate-500">{copy}</p>
                                </div>
                            </li>
                        ))}
                    </ul>
                </section>

                <section className="mx-auto w-full max-w-md">
                    <div className="mb-6 flex items-center justify-between lg:hidden">
                        <Brand />
                        <span className="chip border-indigo-400/30 bg-indigo-400/10 text-indigo-200">
                            <TicketIcon className="h-3.5 w-3.5" /> Ticketing
                        </span>
                    </div>
                    <div className="card p-6 sm:p-8">{children}</div>
                    <p className="mt-5 text-center text-xs text-slate-600">
                        Demo app — admin accounts can be created from the register form.
                    </p>
                </section>
            </div>
        </div>
    );
}
