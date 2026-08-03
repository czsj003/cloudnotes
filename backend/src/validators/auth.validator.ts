import { z } from "zod";

const emailSchema = z
    .string()
    .trim()
    .toLowerCase()
    .email("Please provide a valid email address")
    .max(254, "Email cannot exceed 254 characters");

const passwordSchema = z
    .string()
    .min(8, "Password must contain at least 8 characters")
    .max(72, "Password cannot exceed 72 characters")
    .regex(
        /[a-z]/,
        "Password must contain at least one lowercase letter",
    )
    .regex(
        /[A-Z]/,
        "Password must contain at least one uppercase letter",
    )
    .regex(
        /\d/,
        "Password must contain at least one number",
    );

export const registerSchema = z.object({
    body: z
        .object({
            name: z
                .string()
                .trim()
                .min(2, "Name must contain at least 2 characters")
                .max(80, "Name cannot exceed 80 characters"),

            email: emailSchema,

            password: passwordSchema,

            confirmPassword: z.string(),
        })
        .refine(
            (data) => data.password === data.confirmPassword,
            {
                message: "Passwords do not match",
                path: ["confirmPassword"],
            },
        ),
});

export const loginSchema = z.object({
    body: z.object({
        email: emailSchema,

        password: z
            .string()
            .min(1, "Password is required")
            .max(72, "Password cannot exceed 72 characters"),
    }),
});

export type RegisterInput = z.infer<
    typeof registerSchema
>["body"];

export type LoginInput = z.infer<
    typeof loginSchema
>["body"];