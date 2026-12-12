import { useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { initials } from "../lib/format";
import { Brand } from "./Brand";
import { LogoutIcon, MenuIcon, ShieldIcon, TicketIcon } from "./icons";

const baseLink = "rounded-lg px-3 py-2 text-sm font-medium transition";
const inactiveLink = `${baseLink} text-slate-400 hover:bg-white/5 hover:text-white`;
const activeLink = `${baseLink} bg-white/10 text-white shadow-inner shadow-white/5`;

export function Layout() {
    const { user, logout } = useAuth();
    const [menuOpen, setMenuOpen] = useState(false);
    const location = useLocation();

    const links = [
        { to: "/", label: "Events", end: true },
        { to: "/bookings", label: "My bookings", end: false },
    ];
    if (user?.role === "admin") {
        links.push({ to: "/admin", label: "Manage events", end: false });
    }

    return (
        <div className="flex min-h-screen flex-col">
            <header className="sticky top-0 z-40 border-b border-white/5 bg-[#060713]/80 backdrop-blur-xl">
                <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
                    <Brand />

                    <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
                        {links.map((link) => (
                            <NavLink
                                key={link.to}
                                to={link.to}
                                end={link.end}
                                className={({ isActive }) => (isActive ? activeLink : inactiveLink)}
                            >
                                {link.label}
                            </NavLink>
                        ))}
                    </nav>

                    <div className="hidden items-center gap-3 md:flex">
                        <div className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5">
                            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-fuchsia-500 text-xs font-bold text-white">
                                {initials(user?.name ?? "?")}
                            </span>
                            <span className="max-w-[10rem] truncate text-sm text-slate-200">
                                {user?.name}
                            </span>
                            {user?.role === "admin" ? (
                                <span className="chip border-fuchsia-400/30 bg-fuchsia-400/10 !py-0.5 text-fuchsia-200">
                                    <ShieldIcon className="h-3 w-3" /> Admin
                                </span>
                            ) : null}
                        </div>
                        <button type="button" className="btn btn-ghost !px-3" onClick={logout}>
                            <LogoutIcon className="h-4 w-4" />
                            <span className="sr-only">Log out</span>
                        </button>
                    </div>

                    <button
                        type="button"
                        className="rounded-lg p-2 text-slate-300 transition hover:bg-white/10 hover:text-white md:hidden"
                        onClick={() => setMenuOpen((open) => !open)}
                        aria-expanded={menuOpen}
                        aria-controls="mobile-menu"
                        aria-label="Toggle menu"
                    >
                        <MenuIcon className="h-5 w-5" />
                    </button>
                </div>

                {menuOpen ? (
                    <div
                        id="mobile-menu"
                        className="border-t border-white/5 bg-[#080915] px-4 py-3 md:hidden"
                    >
                        <nav className="flex flex-col gap-1" aria-label="Mobile">
                            {links.map((link) => (
                                <NavLink
                                    key={link.to}
                                    to={link.to}
                                    end={link.end}
                                    onClick={() => setMenuOpen(false)}
                                    className={({ isActive }) =>
                                        `${isActive ? activeLink : inactiveLink} block`
                                    }
                                >
                                    {link.label}
                                </NavLink>
                            ))}
                        </nav>
                        <div className="mt-3 flex items-center justify-between border-t border-white/5 pt-3">
                            <div className="flex items-center gap-2 text-sm text-slate-300">
                                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-fuchsia-500 text-xs font-bold text-white">
                                    {initials(user?.name ?? "?")}
                                </span>
                                <span className="max-w-[12rem] truncate">{user?.email}</span>
                            </div>
                            <button
                                type="button"
                                className="btn btn-ghost !px-3 !py-2"
                                onClick={() => {
                                    setMenuOpen(false);
                                    logout();
                                }}
                            >
                                <LogoutIcon className="h-4 w-4" />
                                Log out
                            </button>
                        </div>
                    </div>
                ) : null}
            </header>

            <main key={location.pathname} className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
                <Outlet />
            </main>

            <footer className="border-t border-white/5 py-6">
                <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 text-xs text-slate-500 sm:flex-row sm:px-6 lg:px-8">
                    <p className="flex items-center gap-1.5">
                        <TicketIcon className="h-3.5 w-3.5 text-indigo-400" />
                        Encore — every seat tells a story.
                    </p>
                    <p>Built with React, Tailwind CSS &amp; Express.</p>
                </div>
            </footer>
        </div>
    );
}
