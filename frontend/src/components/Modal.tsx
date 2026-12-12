import { useEffect, type ReactNode } from "react";
import { CloseIcon } from "./icons";

interface ModalProps {
    title: string;
    subtitle?: string;
    onClose: () => void;
    children: ReactNode;
    size?: "md" | "lg";
}

export function Modal({ title, subtitle, onClose, children, size = "md" }: ModalProps) {
    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                onClose();
            }
        };
        document.addEventListener("keydown", onKeyDown);
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        return () => {
            document.removeEventListener("keydown", onKeyDown);
            document.body.style.overflow = previousOverflow;
        };
    }, [onClose]);

    return (
        <div
            className="fixed inset-0 z-[60] flex items-end justify-center overflow-y-auto p-0 sm:items-center sm:p-4"
            role="dialog"
            aria-modal="true"
            aria-label={title}
        >
            <div
                className="fixed inset-0 bg-black/70 backdrop-blur-sm"
                onClick={onClose}
                aria-hidden="true"
            />
            <div
                className={`relative z-10 w-full animate-rise rounded-t-3xl border border-white/10 bg-[#0b0c1c]/95 shadow-2xl backdrop-blur-xl sm:rounded-3xl ${
                    size === "lg" ? "sm:max-w-2xl" : "sm:max-w-md"
                }`}
            >
                <div className="flex items-start justify-between gap-4 border-b border-white/5 px-5 py-4 sm:px-6">
                    <div>
                        <h2 className="text-lg font-semibold text-white">{title}</h2>
                        {subtitle ? (
                            <p className="mt-0.5 text-sm text-slate-400">{subtitle}</p>
                        ) : null}
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg p-2 text-slate-400 transition hover:bg-white/10 hover:text-white"
                        aria-label="Close dialog"
                    >
                        <CloseIcon className="h-4 w-4" />
                    </button>
                </div>
                <div className="px-5 py-5 sm:px-6">{children}</div>
            </div>
        </div>
    );
}
