import type {
    Request,
    Response,
} from "express";
import {
    rateLimit,
} from "express-rate-limit";

import { env } from "../config/env.js";

function handleRateLimit(
    _request: Request,
    response: Response,
): void {
    response.status(429).json({
        success: false,
        message:
            "Too many requests. Please try again later.",
    });
}

export const apiRateLimiter = rateLimit({
    windowMs: env.API_RATE_LIMIT_WINDOW_MS,
    limit: env.API_RATE_LIMIT_MAX_REQUESTS,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    identifier: "general-api",
    handler: handleRateLimit,
});

export const authRateLimiter = rateLimit({
    windowMs: env.AUTH_RATE_LIMIT_WINDOW_MS,
    limit: env.AUTH_RATE_LIMIT_MAX_REQUESTS,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    identifier: "authentication",
    handler: handleRateLimit,
});
