import type {
    NextFunction,
    Request,
    Response,
} from "express";
import type { ZodType } from "zod";

import { ApiError } from "../utils/ApiError.js";

export function validate(schema: ZodType) {
    return (
        request: Request,
        _response: Response,
        next: NextFunction,
    ): void => {
        const result = schema.safeParse({
            body: request.body,
            params: request.params,
            query: request.query,
        });

        if (!result.success) {
            const details = result.error.issues.map((issue) => ({
                field: issue.path.join("."),
                message: issue.message,
            }));

            next(
                new ApiError(
                    422,
                    "Request validation failed",
                    details,
                ),
            );

            return;
        }

        const validatedData = result.data as {
            body?: unknown;
            params?: unknown;
            query?: unknown;
        };

        request.validated = validatedData;

        if (validatedData.body !== undefined) {
            request.body = validatedData.body;
        }

        next();
    };
}