import { Link } from "react-router-dom";
import { TicketIcon } from "./icons";

export function Brand({ to = "/" }: { to?: string }) {
    return (
        <Link to={to} className="group inline-flex items-center gap-2.5" aria-label="Encore home">
            <span className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-fuchsia-500 shadow-lg shadow-indigo-950/60 transition group-hover:scale-105">
                <TicketIcon className="h-5 w-5 text-white" />
                <span className="absolute inset-0 rounded-xl ring-1 ring-inset ring-white/20" />
            </span>
            <span className="text-lg font-bold tracking-tight text-white">
                Encore<span className="text-fuchsia-400">.</span>
            </span>
        </Link>
    );
}
