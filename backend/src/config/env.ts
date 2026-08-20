import "dotenv/config";

import { z } from "zod";

const environmentSchema = z.object({
    NODE_ENV: z
        .enum([
            "development",
            "test",
            "production",
        ])
        .default("development"),

    PORT: z.coerce
        .number()
        .int()
        .positive()
        .default(5000),

    CLIENT_URL: z
        .url()
        .default("http://localhost:5173"),

    MONGODB_URI: z
        .string()
        .min(1, "MONGODB_URI is required")
        .refine(
            (value) =>
                value.startsWith("mongodb://") ||
                value.startsWith("mongodb+srv://"),
            "MONGODB_URI must be a valid MongoDB connection string",
        ),

    MONGODB_DB_NAME: z
        .string()
        .min(1)
        .default("cloud_notes"),

    JWT_SECRET: z
        .string()
        .min(
            32,
            "JWT_SECRET must contain at least 32 characters",
        ),

    JWT_EXPIRES_IN_SECONDS: z.coerce
        .number()
        .int()
        .positive()
        .default(604800),

    AWS_REGION: z
        .string()
        .trim()
        .min(1)
        .optional(),

    AWS_ACCESS_KEY_ID: z
        .string()
        .trim()
        .min(1)
        .optional(),

    AWS_SECRET_ACCESS_KEY: z
        .string()
        .trim()
        .min(1)
        .optional(),

    AWS_S3_BUCKET_NAME: z
        .string()
        .trim()
        .min(3)
        .optional(),

    MAX_FILE_SIZE_BYTES: z.coerce
        .number()
        .int()
        .positive()
        .max(25 * 1024 * 1024)
        .default(10 * 1024 * 1024),

    DOWNLOAD_URL_EXPIRES_IN_SECONDS: z.coerce
        .number()
        .int()
        .min(60)
        .max(900)
        .default(300),

    API_RATE_LIMIT_WINDOW_MS: z.coerce
        .number().int().min(60_000)
        .default(15 * 60 * 1000),

    API_RATE_LIMIT_MAX_REQUESTS: z.coerce
        .number().int().positive()
        .default(300),

    AUTH_RATE_LIMIT_WINDOW_MS: z.coerce
        .number().int().min(60_000)
        .default(15 * 60 * 1000),

    AUTH_RATE_LIMIT_MAX_REQUESTS: z.coerce
        .number().int().positive()
        .default(10),

    TRUST_PROXY_HOPS: z.coerce
        .number().int().min(0).max(5)
        .default(0),
});

const result = environmentSchema.safeParse(
    process.env,
);

if (!result.success) {
    console.error(
        "Invalid environment variables:",
    );

    for (const issue of result.error.issues) {
        const field =
            issue.path.join(".") ||
            "environment";

        console.error(
            `- ${field}: ${issue.message}`,
        );
    }

    process.exit(1);
}

export const env = result.data;
