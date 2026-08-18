import {
    AlertCircle,
    CheckCircle2,
    Info,
    X,
} from "lucide-react";
import {
    useCallback,
    useEffect,
    useRef,
    useState,
} from "react";

import type { ToastMessage } from "../../types/toast";
import { TOAST_EVENT } from "../../utils/toast";

const MAX_VISIBLE_TOASTS = 4;

function ToastIcon({
    variant,
}: {
    variant: ToastMessage["variant"];
}) {
    if (variant === "success") {
        return <CheckCircle2 size={21} aria-hidden="true" />;
    }

    if (variant === "error") {
        return <AlertCircle size={21} aria-hidden="true" />;
    }

    return <Info size={21} aria-hidden="true" />;
}

export function ToastViewport() {
    const [toasts, setToasts] =
        useState<ToastMessage[]>([]);

    const timersRef = useRef<Map<string, number>>(
        new Map(),
    );

    const removeToast = useCallback((toastId: string) => {
        const timer = timersRef.current.get(toastId);

        if (timer !== undefined) {
            window.clearTimeout(timer);
            timersRef.current.delete(toastId);
        }

        setToasts((currentToasts) =>
            currentToasts.filter(
                (toast) => toast.id !== toastId,
            ),
        );
    }, []);

    useEffect(() => {
        const timers = timersRef.current;

        const handleToast = (event: Event) => {
            const toastEvent =
                event as CustomEvent<ToastMessage>;

            const toast = toastEvent.detail;

            setToasts((currentToasts) => [
                ...currentToasts,
                toast,
            ].slice(-MAX_VISIBLE_TOASTS));

            const timer = window.setTimeout(() => {
                removeToast(toast.id);
            }, toast.duration);

            timers.set(toast.id, timer);
        };

        window.addEventListener(TOAST_EVENT, handleToast);

        return () => {
            window.removeEventListener(
                TOAST_EVENT,
                handleToast,
            );

            for (const timer of timers.values()) {
                window.clearTimeout(timer);
            }

            timers.clear();
        };
    }, [removeToast]);

    return (
        <div
            className="toast-viewport"
            aria-live="polite"
            aria-atomic="false"
        >
            {toasts.map((toast) => (
                <div
                    className={`toast toast-${toast.variant}`}
                    key={toast.id}
                    role={
                        toast.variant === "error"
                            ? "alert"
                            : "status"
                    }
                >
                    <div className="toast-icon">
                        <ToastIcon variant={toast.variant} />
                    </div>

                    <p>{toast.message}</p>

                    <button
                        type="button"
                        aria-label="Dismiss notification"
                        onClick={() => {
                            removeToast(toast.id);
                        }}
                    >
                        <X size={17} aria-hidden="true" />
                    </button>
                </div>
            ))}
        </div>
    );
}
