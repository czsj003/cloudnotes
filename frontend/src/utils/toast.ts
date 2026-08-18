import type {
    ShowToastOptions,
    ToastMessage,
} from "../types/toast";

export const TOAST_EVENT =
    "cloud-notes:toast";

const DEFAULT_DURATION = 4_000;
const MINIMUM_DURATION = 1_000;
const MAXIMUM_DURATION = 10_000;

function createToastId(): string {
    if (
        typeof crypto !== "undefined" &&
        "randomUUID" in crypto
    ) {
        return crypto.randomUUID();
    }

    return [
        Date.now(),
        Math.random().toString(36).slice(2),
    ].join("-");
}

export function showToast({
    message,
    variant = "success",
    duration = DEFAULT_DURATION,
}: ShowToastOptions): void {
    if (typeof window === "undefined") {
        return;
    }

    const normalizedMessage = message.trim();

    if (!normalizedMessage) {
        return;
    }

    const toast: ToastMessage = {
        id: createToastId(),
        message: normalizedMessage,
        variant,
        duration: Math.min(
            Math.max(duration, MINIMUM_DURATION),
            MAXIMUM_DURATION,
        ),
    };

    window.dispatchEvent(
        new CustomEvent<ToastMessage>(TOAST_EVENT, {
            detail: toast,
        }),
    );
}
