import { AlertTriangle } from "lucide-react";
import {
    useEffect,
    useId,
    useRef,
} from "react";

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
    const titleId = useId();
    const descriptionId = useId();
    const dialogRef = useRef<HTMLElement | null>(null);
    const cancelButtonRef =
        useRef<HTMLButtonElement | null>(null);
    const previousFocusRef =
        useRef<HTMLElement | null>(null);
    const onCancelRef = useRef(onCancel);
    const isConfirmingRef = useRef(isConfirming);

    useEffect(() => {
        onCancelRef.current = onCancel;
    }, [onCancel]);

    useEffect(() => {
        isConfirmingRef.current = isConfirming;
    }, [isConfirming]);

    useEffect(() => {
        if (!isOpen) {
            return;
        }

        previousFocusRef.current =
            document.activeElement instanceof HTMLElement
                ? document.activeElement
                : null;

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";

        window.requestAnimationFrame(() => {
            cancelButtonRef.current?.focus();
        });

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                if (!isConfirmingRef.current) {
                    event.preventDefault();
                    onCancelRef.current();
                }

                return;
            }

            if (event.key !== "Tab") {
                return;
            }

            const focusableElements =
                dialogRef.current?.querySelectorAll<HTMLElement>(
                    [
                        "button:not([disabled])",
                        "a[href]",
                        "input:not([disabled])",
                        "select:not([disabled])",
                        "textarea:not([disabled])",
                        '[tabindex]:not([tabindex="-1"])',
                    ].join(","),
                );

            if (!focusableElements || focusableElements.length === 0) {
                event.preventDefault();
                return;
            }

            const firstElement = focusableElements[0];
            const lastElement =
                focusableElements[focusableElements.length - 1];

            if (
                event.shiftKey &&
                document.activeElement === firstElement
            ) {
                event.preventDefault();
                lastElement?.focus();
                return;
            }

            if (
                !event.shiftKey &&
                document.activeElement === lastElement
            ) {
                event.preventDefault();
                firstElement?.focus();
            }
        };

        document.addEventListener("keydown", handleKeyDown);

        return () => {
            document.removeEventListener("keydown", handleKeyDown);
            document.body.style.overflow = previousOverflow;
            previousFocusRef.current?.focus();
        };
    }, [isOpen]);

    if (!isOpen) {
        return null;
    }

    return (
        <div
            className="dialog-backdrop"
            role="presentation"
        >
            <section
                ref={dialogRef}
                className="confirm-dialog"
                role="alertdialog"
                aria-modal="true"
                aria-labelledby={titleId}
                aria-describedby={descriptionId}
            >
                <AlertTriangle
                    className="dialog-warning-icon"
                    aria-hidden="true"
                />

                <h2 id={titleId}>
                    {title}
                </h2>

                <p id={descriptionId}>
                    {message}
                </p>

                <div className="dialog-actions">
                    <button
                        ref={cancelButtonRef}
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
