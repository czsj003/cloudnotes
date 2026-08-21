import axios from "axios";

import type {
    ApiErrorResponse,
} from "../types/auth";

const STATUS_MESSAGES:
    Readonly<
        Record<number, string>
    > = {
    400:
        "The request was invalid",

    401:
        "Authentication is required",

    403:
        "You do not have permission to perform this action",

    404:
        "The requested resource could not be found",

    408:
        "The request timed out",

    413:
        "The uploaded file or request is too large",

    415:
        "The selected file type is not supported",

    429:
        "Too many requests. Please wait and try again",

    500:
        "The server encountered an unexpected error",

    502:
        "The server is temporarily unavailable",

    503:
        "The service is temporarily unavailable",
};

export function getApiErrorMessage(
    error: unknown,
    fallbackMessage =
        "Something went wrong",
): string {
    if (
        !axios.isAxiosError<
            ApiErrorResponse
        >(error)
    ) {
        return fallbackMessage;
    }

    if (
        error.code ===
        "ERR_CANCELED"
    ) {
        return fallbackMessage;
    }

    if (
        error.code ===
        "ECONNABORTED"
    ) {
        return (
            "The server took too long to respond"
        );
    }

    if (!error.response) {
        return (
            "Unable to connect to the server"
        );
    }

    const serverMessage =
        error.response.data
            ?.message;

    if (
        typeof serverMessage ===
        "string" &&
        serverMessage.trim()
            .length > 0
    ) {
        return serverMessage;
    }

    return (
        STATUS_MESSAGES[
        error.response.status
        ] ??
        fallbackMessage
    );
}