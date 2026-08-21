import {
    AxiosError,
    AxiosHeaders,
} from "axios";
import {
    describe,
    expect,
    it,
} from "vitest";

import type {
    ApiErrorResponse,
} from "../types/auth";
import {
    getApiErrorMessage,
} from "./getApiErrorMessage";

function createAxiosError(
    options: {
        status?: number;
        message?: string;
        code?: string;
        hasResponse?: boolean;
    },
): AxiosError<ApiErrorResponse> {
    const {
        status = 500,
        message,
        code,
        hasResponse = true,
    } = options;

    return new AxiosError<
        ApiErrorResponse
    >(
        "Request failed",
        code,
        undefined,
        undefined,
        hasResponse
            ? {
                data: {
                    success: false,
                    message:
                        message ?? "",
                },

                status,

                statusText:
                    "Request failed",

                headers: {},

                config: {
                    headers:
                        new AxiosHeaders(),
                },
            }
            : undefined,
    );
}

describe(
    "getApiErrorMessage",
    () => {
        it(
            "returns the backend message",
            () => {
                const error =
                    createAxiosError({
                        status: 422,

                        message:
                            "Title is required",
                    });

                expect(
                    getApiErrorMessage(
                        error,
                    ),
                ).toBe(
                    "Title is required",
                );
            },
        );

        it(
            "returns a connection message without a response",
            () => {
                const error =
                    createAxiosError({
                        hasResponse:
                            false,
                    });

                expect(
                    getApiErrorMessage(
                        error,
                    ),
                ).toBe(
                    "Unable to connect to the server",
                );
            },
        );

        it(
            "returns a timeout message",
            () => {
                const error =
                    createAxiosError({
                        hasResponse:
                            false,

                        code:
                            "ECONNABORTED",
                    });

                expect(
                    getApiErrorMessage(
                        error,
                    ),
                ).toBe(
                    "The server took too long to respond",
                );
            },
        );

        it(
            "uses a status fallback",
            () => {
                const error =
                    createAxiosError({
                        status: 429,
                    });

                expect(
                    getApiErrorMessage(
                        error,
                    ),
                ).toBe(
                    "Too many requests. Please wait and try again",
                );
            },
        );

        it(
            "uses the provided fallback for non-Axios errors",
            () => {
                expect(
                    getApiErrorMessage(
                        new Error(
                            "Unknown error",
                        ),
                        "Unable to save note",
                    ),
                ).toBe(
                    "Unable to save note",
                );
            },
        );
    },
);