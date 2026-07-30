import type { Response } from "express";

interface SuccessResponseOptions<T> {
    statusCode?: number;
    message?: string;
    data: T;
}

export function sendSuccess<T>(
    response: Response,
    options: SuccessResponseOptions<T>,
): Response {
    const {
        statusCode = 200,
        message = "Request completed successfully",
        data,
    } = options;

    return response.status(statusCode).json({
        success: true,
        message,
        data,
    });
}