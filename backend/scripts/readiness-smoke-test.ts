import type { Server } from "node:http";

import mongoose from "mongoose";

import app from "../src/app.js";
import {
    connectToDatabase,
    disconnectFromDatabase,
} from "../src/config/database.js";

interface ApiResponse {
    success: boolean;
    message: string;
    data: {
        database: string;
        timestamp: string;
    };
}

function assert(
    condition: unknown,
    message: string,
): asserts condition {
    if (!condition) {
        throw new Error(message);
    }
}

async function closeServer(
    server: Server,
): Promise<void> {
    await new Promise<void>((resolve, reject) => {
        server.close((error) => {
            if (error) {
                reject(error);
                return;
            }
            resolve();
        });
    });
}

async function readJson(
    response: Response,
): Promise<ApiResponse> {
    return await response.json() as ApiResponse;
}

async function main(): Promise<void> {
    let server: Server | undefined;

    try {
        await connectToDatabase();
        assert(
            mongoose.connection.readyState === 1,
            "MongoDB should be connected",
        );

        server = app.listen(0);
        await new Promise<void>((resolve) => {
            server?.once("listening", resolve);
        });

        const address = server.address();
        assert(
            address && typeof address === "object",
            "Test server did not start",
        );

        const baseUrl =
            `http://127.0.0.1:${address.port}/api`;
        const healthResponse =
            await fetch(`${baseUrl}/health`);
        assert(
            healthResponse.status === 200,
            "Health endpoint should return 200",
        );

        const readyResponse =
            await fetch(`${baseUrl}/health/ready`);
        assert(
            readyResponse.status === 200,
            "Readiness endpoint should return 200",
        );

        const readyBody = await readJson(readyResponse);
        assert(
            readyBody.success &&
            readyBody.data.database === "connected",
            "Readiness should report a connected database",
        );

        await disconnectFromDatabase();

        const unavailableResponse =
            await fetch(`${baseUrl}/health/ready`);
        assert(
            unavailableResponse.status === 503,
            "Readiness should return 503 without MongoDB",
        );

        const unavailableBody =
            await readJson(unavailableResponse);
        assert(
            !unavailableBody.success &&
            unavailableBody.data.database === "disconnected",
            "Unavailable readiness should report disconnected database",
        );

        console.log("Readiness smoke test passed");
    } finally {
        if (mongoose.connection.readyState !== 0) {
            await disconnectFromDatabase();
        }
        if (server) {
            await closeServer(server);
        }
    }
}

main().catch((error: unknown) => {
    console.error("Readiness smoke test failed:", error);
    process.exitCode = 1;
});
