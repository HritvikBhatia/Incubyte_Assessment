import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";
import { AlertIcon, CheckIcon, CloseIcon } from "./icons";

type ToastType = "success" | "error";

interface ToastItem {
    id: number;
    message: string;
    type: ToastType;
}

interface ToastContextValue {
    push(message: string, type?: ToastType): void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
    const [toasts, setToasts] = useState<ToastItem[]>([]);
    const nextId = useRef(0);

    const dismiss = useCallback((id: number) => {
        setToasts((current) => current.filter((toast) => toast.id !== id));
    }, []);

    const push = useCallback(
        (message: string, type: ToastType = "success") => {
            nextId.current += 1;
            const id = nextId.current;
            setToasts((current) => [...current, { id, message, type }]);
            window.setTimeout(() => dismiss(id), 4500);
        },
        [dismiss],
    );

    const value = useMemo(() => ({ push }), [push]);

    return (
        <ToastContext.Provider value={value}>
            {children}
            <div
                className="pointer-events-none fixed bottom-4 right-4 z-[70] flex w-[min(22rem,calc(100vw-2rem))] flex-col gap-2"
                aria-live="polite"
            >
                {toasts.map((toast) => (
                    <div
                        key={toast.id}
                        className={`pointer-events-auto flex items-start gap-3 rounded-2xl border p-3.5 shadow-2xl backdrop-blur-xl animate-rise ${
                            toast.type === "success"
                                ? "border-emerald-400/25 bg-emerald-950/80 text-emerald-100"
                                : "border-rose-400/25 bg-rose-950/80 text-rose-100"
                        }`}
                        role="status"
                    >
                        <span
                            className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                                toast.type === "success"
                                    ? "bg-emerald-400/15 text-emerald-300"
                                    : "bg-rose-400/15 text-rose-300"
                            }`}
                        >
                            {toast.type === "success" ? (
                                <CheckIcon className="h-4 w-4" />
                            ) : (
                                <AlertIcon className="h-4 w-4" />
                            )}
                        </span>
                        <p className="flex-1 text-sm leading-relaxed">{toast.message}</p>
                        <button
                            type="button"
                            onClick={() => dismiss(toast.id)}
                            className="rounded-md p-1 text-white/50 transition hover:bg-white/10 hover:text-white"
                            aria-label="Dismiss notification"
                        >
                            <CloseIcon className="h-3.5 w-3.5" />
                        </button>
                    </div>
                ))}
            </div>
        </ToastContext.Provider>
    );
}

export function useToast(): ToastContextValue {
    const context = useContext(ToastContext);
    if (!context) {
        throw new Error("useToast must be used inside a ToastProvider");
    }
    return context;
}
