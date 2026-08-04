import { z } from "zod";

export const loginFormSchema = z.object({
    email: z
        .string()
        .trim()
        .email("Enter a valid email address"),

    password: z
        .string()
        .min(1, "Password is required"),
});

export const registerFormSchema = z
    .object({
        name: z
            .string()
            .trim()
            .min(2, "Name must contain at least 2 characters")
            .max(80, "Name cannot exceed 80 characters"),

        email: z
            .string()
            .trim()
            .email("Enter a valid email address"),

        password: z
            .string()
            .min(8, "Password must contain at least 8 characters")
            .max(72, "Password cannot exceed 72 characters")
            .regex(
                /[a-z]/,
                "Include at least one lowercase letter",
            )
            .regex(
                /[A-Z]/,
                "Include at least one uppercase letter",
            )
            .regex(
                /\d/,
                "Include at least one number",
            ),

        confirmPassword: z.string(),
    })
    .refine(
        (data) =>
            data.password === data.confirmPassword,
        {
            path: ["confirmPassword"],
            message: "Passwords do not match",
        },
    );

export type LoginFormValues = z.infer<
    typeof loginFormSchema
>;

export type RegisterFormValues = z.infer<
    typeof registerFormSchema
>;