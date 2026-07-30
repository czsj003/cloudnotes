import mongoose from "mongoose";

import { env } from "./env.js";

export async function connectToDatabase(): Promise<void> {
    try {
        await mongoose.connect(env.MONGODB_URI, {
            dbName: env.MONGODB_DB_NAME,
        });

        console.log(
            `MongoDB connected: ${mongoose.connection.host}/${mongoose.connection.name}`,
        );
    } catch (error) {
        console.error("MongoDB connection failed:", error);
        throw error;
    }
}

export async function disconnectFromDatabase(): Promise<void> {
    await mongoose.disconnect();
    console.log("MongoDB disconnected");
}
