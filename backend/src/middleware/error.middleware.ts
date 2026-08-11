import type {
    ErrorRequestHandler,
    NextFunction,
    Request,
    Response,
} from "express";
import mongoose from "mongoose";
import multer from "multer";

import { env } from "../config/env.js";
import { ApiError } from "../utils/ApiError.js";

interface MongoDuplicateKeyError
    extends Error {
    code: number;
    keyValue?: Record<
        string,
        unknown
    >;
}

export const errorHandler:
    ErrorRequestHandler = (
        error: unknown,
        _request: Request,
        response: Response,
        _next: NextFunction,
    ): void => {
        let statusCode = 500;
        let message =
            "Internal server error";
        let details: unknown;

        if (error instanceof ApiError) {
            statusCode =
                error.statusCode;

            message =
                error.message;

            details =
                error.details;
        } else if (
            error instanceof
            multer.MulterError
        ) {
            if (
                error.code ===
                "LIMIT_FILE_SIZE"
            ) {
                statusCode = 413;
                message =
                    "Uploaded file is too large";
            } else if (
                error.code ===
                "LIMIT_UNEXPECTED_FILE"
            ) {
                statusCode = 422;
                message =
                    "Only one file field named 'file' is allowed";
            } else if (
                error.code ===
                "LIMIT_PART_COUNT"
            ) {
                statusCode = 422;
                message =
                    "Too many multipart fields";
            } else {
                statusCode = 422;
                message =
                    "Invalid multipart upload";
            }

            details = {
                code: error.code,
                field: error.field,
            };
        } else if (
            error instanceof
            mongoose.Error.ValidationError
        ) {
            statusCode = 422;
            message =
                "Database validation failed";

            details = Object
                .values(error.errors)
                .map(
                    (validationError) =>
                        validationError.message,
                );
        } else if (
            error instanceof
            mongoose.Error.CastError
        ) {
            statusCode = 400;
            message =
                `Invalid ${error.path}`;
        } else if (
            error instanceof Error &&
            "code" in error &&
            (
                error as
                MongoDuplicateKeyError
            ).code === 11000
        ) {
            const duplicateError =
                error as
                MongoDuplicateKeyError;

            statusCode = 409;
            message =
                "A record with this value already exists";

            details =
                duplicateError.keyValue;
        }

        if (statusCode >= 500) {
            console.error(error);
        }

        const responseBody:
            Record<string, unknown> = {
            success: false,
            message,
        };

        if (details !== undefined) {
            responseBody.details =
                details;
        }

        if (
            env.NODE_ENV ===
            "development" &&
            error instanceof Error
        ) {
            responseBody.stack =
                error.stack;
        }

        response
            .status(statusCode)
            .json(responseBody);
    };
