import type {
    NextFunction,
    Request,
    Response,
} from "express";

import { ApiError } from "../utils/ApiError.js";

export function notFoundHandler(
    request: Request,
    _response: Response,
    next: NextFunction,
): void {
    next(
        new ApiError(
            404,
            `Route ${request.method} ${request.originalUrl} not found`,
        ),
    );
}