import { AlertTriangle } from "lucide-react";

interface ConfirmDialogProps {
    isOpen: boolean;
    title: string;
    message: string;
    confirmLabel?: string;
    isConfirming?: boolean;
    onConfirm: () => void;
    onCancel: () => void;
}

export function ConfirmDialog({
    isOpen,
    title,
    message,
    confirmLabel = "Delete",
    isConfirming = false,
    onConfirm,
    onCancel,
}: ConfirmDialogProps) {
    if (!isOpen) {
        return null;
    }

    return (
        <div
            className="dialog-backdrop"
            role="presentation"
        >
            <section
                className="confirm-dialog"
                role="alertdialog"
                aria-modal="true"
                aria-labelledby="confirm-dialog-title"
                aria-describedby="confirm-dialog-description"
            >
                <AlertTriangle
                    className="dialog-warning-icon"
                    aria-hidden="true"
                />

                <h2 id="confirm-dialog-title">
                    {title}
                </h2>

                <p id="confirm-dialog-description">
                    {message}
                </p>

                <div className="dialog-actions">
                    <button
                        className="secondary-button"
                        type="button"
                        disabled={isConfirming}
                        onClick={onCancel}
                    >
                        Cancel
                    </button>

                    <button
                        className="danger-button"
                        type="button"
                        disabled={isConfirming}
                        onClick={onConfirm}
                    >
                        {isConfirming
                            ? "Deleting..."
                            : confirmLabel}
                    </button>
                </div>
            </section>
        </div>
    );
}