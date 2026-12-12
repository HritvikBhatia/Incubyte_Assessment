import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../components/Toast";
import { AuthShell } from "../components/AuthShell";
import { AlertIcon, ArrowRightIcon } from "../components/icons";

export function LoginPage() {
    const { login } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const { push } = useToast();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);

    const from = (location.state as { from?: string } | null)?.from ?? "/";

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault();
        setBusy(true);
        setError(null);
        try {
            await login(email, password);
            push("Welcome back to Encore.");
            navigate(from, { replace: true });
        } catch (caught) {
            setError(caught instanceof Error ? caught.message : "Could not sign in.");
        } finally {
            setBusy(false);
        }
    };

    return (
        <AuthShell>
            <div className="mb-6">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-indigo-300">
                    Welcome back
                </p>
                <h1 className="mt-2 text-2xl font-bold text-white">Sign in to your account</h1>
                <p className="mt-1.5 text-sm text-slate-400">
                    Pick up where you left off and grab those seats.
                </p>
            </div>

            <form onSubmit={(submitEvent) => void handleSubmit(submitEvent)} className="space-y-4">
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
                            autoComplete="current-password"
                            required
                            value={password}
                            onChange={(changeEvent) => setPassword(changeEvent.target.value)}
                            className="input pr-16"
                            placeholder="••••••••"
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

                {error ? (
                    <p className="flex items-start gap-2 rounded-xl border border-rose-400/25 bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-200">
                        <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
                        {error}
                    </p>
                ) : null}

                <button type="submit" className="btn btn-primary w-full" disabled={busy}>
                    {busy ? "Signing in…" : "Sign in"}
                    {!busy ? <ArrowRightIcon className="h-4 w-4" /> : null}
                </button>
            </form>

            <p className="mt-6 text-center text-sm text-slate-400">
                New here?{" "}
                <Link to="/register" className="font-semibold text-indigo-300 hover:text-indigo-200">
                    Create an account
                </Link>
            </p>
        </AuthShell>
    );
}
