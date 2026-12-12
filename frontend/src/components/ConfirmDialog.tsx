import { useState, type ReactNode } from "react";
import { Modal } from "./Modal";
import { AlertIcon } from "./icons";

interface ConfirmDialogProps {
    title: string;
    message: ReactNode;
    confirmLabel?: string;
    cancelLabel?: string;
    danger?: boolean;
    onConfirm: () => Promise<void> | void;
    onClose: () => void;
}

export function ConfirmDialog({
    title,
    message,
    confirmLabel = "Confirm",
    cancelLabel = "Keep it",
    danger = true,
    onConfirm,
    onClose,
}: ConfirmDialogProps) {
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleConfirm = async () => {
        setBusy(true);
        setError(null);
        try {
            await onConfirm();
            onClose();
        } catch (caught) {
            setError(caught instanceof Error ? caught.message : "Something went wrong.");
        } finally {
            setBusy(false);
        }
    };

    return (
        <Modal title={title} onClose={onClose}>
            <div className="space-y-5">
                <div className="text-sm leading-relaxed text-slate-300">{message}</div>
                {error ? (
                    <p className="flex items-start gap-2 rounded-xl border border-rose-400/25 bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-200">
                        <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
                        {error}
                    </p>
                ) : null}
                <div className="flex justify-end gap-2">
                    <button type="button" className="btn btn-ghost" onClick={onClose} disabled={busy}>
                        {cancelLabel}
                    </button>
                    <button
                        type="button"
                        className={danger ? "btn btn-danger" : "btn btn-primary"}
                        onClick={() => void handleConfirm()}
                        disabled={busy}
                    >
                        {busy ? "Working…" : confirmLabel}
                    </button>
                </div>
            </div>
        </Modal>
    );
}
