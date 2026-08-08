import { z } from "zod";

import { parseTags } from "../../utils/parseTags";

export const noteFormSchema = z
    .object({
        title: z
            .string()
            .trim()
            .min(1, "Title is required")
            .max(
                200,
                "Title cannot exceed 200 characters",
            ),

        content: z
            .string()
            .max(
                50_000,
                "Content cannot exceed 50000 characters",
            ),

        tags: z.string(),
    })
    .refine(
        (values) =>
            parseTags(values.tags).length <= 10,
        {
            path: ["tags"],
            message: "A note cannot have more than 10 tags",
        },
    )
    .refine(
        (values) =>
            parseTags(values.tags).every(
                (tag) => tag.length <= 30,
            ),
        {
            path: ["tags"],
            message:
                "Each tag cannot exceed 30 characters",
        },
    );

export type NoteFormValues = z.infer<
    typeof noteFormSchema
>;