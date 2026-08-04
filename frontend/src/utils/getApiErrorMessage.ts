import axios from "axios";

import type {
    ApiErrorResponse,
} from "../types/auth";

export function getApiErrorMessage(
    error: unknown,
    fallbackMessage = "Something went wrong",
): string {
    if (!axios.isAxiosError<ApiErrorResponse>(error)) {
        return fallbackMessage;
    }

    if (!error.response) {
        return "Unable to connect to the server";
    }

    return (
        error.response.data?.message ??
        fallbackMessage
    );
}