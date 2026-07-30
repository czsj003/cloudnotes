import type { Server } from "node:http";

import app from "./app.js";
import {
    connectToDatabase,
    disconnectFromDatabase,
} from "./config/database.js";
import { env } from "./config/env.js";

let server: Server | undefined;
let isShuttingDown = false;

async function startServer(): Promise<void> {
    try {
        await connectToDatabase();

        server = app.listen(env.PORT, () => {
            console.log(
                `Cloud Notes API is running at http://localhost:${env.PORT}`,
            );
        });
    } catch (error) {
        console.error("Failed to start the application:", error);
        process.exit(1);
    }
}

async function shutdown(signal: string): Promise<void> {
    if (isShuttingDown) {
        return;
    }

    isShuttingDown = true;
    console.log(`${signal} received. Shutting down...`);

    const forceExitTimer = setTimeout(() => {
        console.error("Forced shutdown after timeout");
        process.exit(1);
    }, 10_000);

    forceExitTimer.unref();

    try {
        if (server) {
            await new Promise<void>((resolve, reject) => {
                server?.close((error) => {
                    if (error) {
                        reject(error);
                        return;
                    }

                    resolve();
                });
            });
        }

        await disconnectFromDatabase();
        process.exit(0);
    } catch (error) {
        console.error("Error during shutdown:", error);
        process.exit(1);
    }
}

process.on("SIGINT", () => {
    void shutdown("SIGINT");
});

process.on("SIGTERM", () => {
    void shutdown("SIGTERM");
});

process.on("unhandledRejection", (reason) => {
    console.error("Unhandled promise rejection:", reason);
    void shutdown("unhandledRejection");
});

process.on("uncaughtException", (error) => {
    console.error("Uncaught exception:", error);
    void shutdown("uncaughtException");
});

void startServer();
