import "dotenv/config";

import { z } from "zod";

const environmentSchema = z.object({
    NODE_ENV: z
        .enum(["development", "test", "production"])
        .default("development"),

    PORT: z.coerce.number().int().positive().default(5000),

    CLIENT_URL: z.url().default("http://localhost:5173"),

    MONGODB_URI: z
        .string()
        .min(1, "MONGODB_URI is required")
        .refine(
            (value) =>
                value.startsWith("mongodb://") ||
                value.startsWith("mongodb+srv://"),
            "MONGODB_URI must be a valid MongoDB connection string",
        ),
    MONGODB_DB_NAME: z.string().min(1).default("cloud_notes"),

    JWT_SECRET: z
        .string()
        .min(32, "JWT_SECRET must contain at least 32 characters"),

    JWT_EXPIRES_IN_SECONDS: z.coerce
        .number()
        .int()
        .positive()
        .default(604800),

    AWS_REGION: z.string().optional(),
    AWS_ACCESS_KEY_ID: z.string().optional(),
    AWS_SECRET_ACCESS_KEY: z.string().optional(),
    AWS_S3_BUCKET_NAME: z.string().optional(),
});

const result = environmentSchema.safeParse(process.env);

if (!result.success) {
    console.error("Invalid environment variables:");

    for (const issue of result.error.issues) {
        const field = issue.path.join(".") || "environment";
        console.error(`- ${field}: ${issue.message}`);
    }

    process.exit(1);
}

export const env = result.data;
