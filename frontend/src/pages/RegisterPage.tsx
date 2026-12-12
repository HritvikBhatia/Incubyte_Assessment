import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../components/Toast";
import { AuthShell } from "../components/AuthShell";
import { AlertIcon, ArrowRightIcon, ShieldIcon, TicketIcon } from "../components/icons";
import type { Role } from "../types";

const roleOptions: { value: Role; label: string; hint: string; icon: typeof TicketIcon }[] = [
    { value: "user", label: "Attendee", hint: "Browse & book events", icon: TicketIcon },
    { value: "admin", label: "Admin", hint: "Manage events too", icon: ShieldIcon },
];

export function RegisterPage() {
    const { register } = useAuth();
    const navigate = useNavigate();
    const { push } = useToast();

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [role, setRole] = useState<Role>("user");
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault();
        setBusy(true);
        setError(null);
        try {
            await register({ name, email, password, role });
            push("Account created. Welcome to Encore!");
            navigate("/", { replace: true });
        } catch (caught) {
            setError(caught instanceof Error ? caught.message : "Could not create your account.");
        } finally {
            setBusy(false);
        }
    };

    return (
        <AuthShell>
            <div className="mb-6">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-fuchsia-300">
                    Join Encore
                </p>
                <h1 className="mt-2 text-2xl font-bold text-white">Create your account</h1>
                <p className="mt-1.5 text-sm text-slate-400">
                    One account for booking, managing and cancelling tickets.
                </p>
            </div>

            <form onSubmit={(submitEvent) => void handleSubmit(submitEvent)} className="space-y-4">
                <div>
                    <label htmlFor="name" className="label">
                        Full name
                    </label>
                    <input
                        id="name"
                        type="text"
                        autoComplete="name"
                        required
                        value={name}
                        onChange={(changeEvent) => setName(changeEvent.target.value)}
                        className="input"
                        placeholder="Ada Lovelace"
                    />
                </div>

                <div>
                    <label htmlFor="email" className="label">
                        Email
                    </label>
                    <input
                        id="email"
                        type="email"
                        autoComplete="email"
                        required
                        value={email}
                        onChange={(changeEvent) => setEmail(changeEvent.target.value)}
                        className="input"
                        placeholder="you@example.com"
                    />
                </div>

                <div>
                    <label htmlFor="password" className="label">
                        Password
                    </label>
                    <div className="relative">
                        <input
                            id="password"
                            type={showPassword ? "text" : "password"}
                            autoComplete="new-password"
                            required
                            minLength={6}
                            value={password}
                            onChange={(changeEvent) => setPassword(changeEvent.target.value)}
                            className="input pr-16"
                            placeholder="At least 6 characters"
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword((visible) => !visible)}
                            className="absolute inset-y-0 right-0 px-3 text-xs font-semibold text-slate-400 transition hover:text-white"
                        >
                            {showPassword ? "Hide" : "Show"}
                        </button>
                    </div>
                </div>

                <div>
                    <span className="label">Account type</span>
                    <div className="grid grid-cols-2 gap-2">
                        {roleOptions.map(({ value, label, hint, icon: Icon }) => {
                            const selected = role === value;
                            return (
                                <button
                                    key={value}
                                    type="button"
                                    onClick={() => setRole(value)}
                                    aria-pressed={selected}
                                    className={`rounded-xl border px-3 py-2.5 text-left transition ${
                                        selected
                                            ? "border-indigo-400/60 bg-indigo-500/15 shadow-lg shadow-indigo-950/30"
                                            : "border-white/10 bg-white/[0.03] hover:border-white/20 hover:bg-white/[0.06]"
                                    }`}
                                >
                                    <span
                                        className={`flex items-center gap-1.5 text-sm font-semibold ${
                                            selected ? "text-indigo-200" : "text-slate-300"
                                        }`}
                                    >
                                        <Icon className="h-4 w-4" />
                                        {label}
                                    </span>
                                    <span className="mt-0.5 block text-[0.7rem] text-slate-500">
                                        {hint}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                    <p className="mt-1.5 text-[0.7rem] text-slate-600">
                        Admin is available in this demo to showcase event management.
                    </p>
                </div>

                {error ? (
                    <p className="flex items-start gap-2 rounded-xl border border-rose-400/25 bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-200">
                        <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
                        {error}
                    </p>
                ) : null}

                <button type="submit" className="btn btn-primary w-full" disabled={busy}>
                    {busy ? "Creating account…" : "Create account"}
                    {!busy ? <ArrowRightIcon className="h-4 w-4" /> : null}
                </button>
            </form>

            <p className="mt-6 text-center text-sm text-slate-400">
                Already have an account?{" "}
                <Link to="/login" className="font-semibold text-indigo-300 hover:text-indigo-200">
                    Sign in
                </Link>
            </p>
        </AuthShell>
    );
}
