export type ToastVariant =
    | "success"
    | "error"
    | "info";

export interface ToastMessage {
    id: string;
    message: string;
    variant: ToastVariant;
    duration: number;
}

export interface ShowToastOptions {
    message: string;
    variant?: ToastVariant;
    duration?: number;
}
