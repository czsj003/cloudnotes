import type { Request, Response } from "express";
import mongoose from "mongoose";

import { env } from "../config/env.js";
import { sendSuccess } from "../utils/sendResponse.js";

const databaseStates: Record<number, string> = {
    0: "disconnected",
    1: "connected",
    2: "connecting",
    3: "disconnecting",
};

function getDatabaseState(): string {
    return databaseStates[
        mongoose.connection.readyState
    ] ?? "unknown";
}

export function getHealth(
    _request: Request,
    response: Response,
): Response {
    return sendSuccess(response, {
        message: "Cloud Notes API is running",
        data: {
            environment: env.NODE_ENV,
            database: getDatabaseState(),
            uptimeSeconds: Math.floor(process.uptime()),
            timestamp: new Date().toISOString(),
        },
    });
}

export function getReadiness(
    _request: Request,
    response: Response,
): Response {
    const database =
        getDatabaseState();

    if (
        mongoose.connection
            .readyState !== 1
    ) {
        return response
            .status(503)
            .json({
                success: false,
                message:
                    "Cloud Notes API is not ready",
                data: {
                    database,
                    timestamp:
                        new Date()
                            .toISOString(),
                },
            });
    }

    return sendSuccess(response, {
        message:
            "Cloud Notes API is ready",
        data: {
            database,
            timestamp:
                new Date()
                    .toISOString(),
        },
    });
}
