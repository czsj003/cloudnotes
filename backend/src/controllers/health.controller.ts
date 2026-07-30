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

export function getHealth(
    _request: Request,
    response: Response,
): Response {
    const databaseState =
        databaseStates[mongoose.connection.readyState] ?? "unknown";

    return sendSuccess(response, {
        message: "Cloud Notes API is running",
        data: {
            environment: env.NODE_ENV,
            database: databaseState,
            uptimeSeconds: Math.floor(process.uptime()),
            timestamp: new Date().toISOString(),
        },
    });
}
