import { z } from "zod";

import { normalizeTags } from "../utils/normalizeTags.js";

const objectIdSchema = z
    .string()
    .regex(
        /^[a-f\d]{24}$/i,
        "Invalid note ID",
    );

const tagsSchema = z
    .array(
        z
            .string()
            .trim()
            .min(1, "Tags cannot be empty")
            .max(
                30,
                "Each tag cannot exceed 30 characters",
            ),
    )
    .max(10, "A note cannot have more than 10 tags")
    .transform(normalizeTags);

const titleSchema = z
    .string()
    .trim()
    .min(1, "Note title is required")
    .max(
        200,
        "Note title cannot exceed 200 characters",
    );

const contentSchema = z
    .string()
    .max(
        50_000,
        "Note content cannot exceed 50000 characters",
    );

const createNoteFieldsSchema = z
    .object({
        title: titleSchema,
        content: contentSchema.default(""),
        tags: tagsSchema.default([]),
    })
    .strict();

const updateNoteFieldsSchema = z
    .object({
        title: titleSchema.optional(),
        content: contentSchema.optional(),
        tags: tagsSchema.optional(),
    })
    .strict()
    .refine(
        (body) => Object.keys(body).length > 0,
        "At least one note field is required",
    );

export const createNoteSchema = z.object({
    body: createNoteFieldsSchema,
});

export const noteIdSchema = z.object({
    params: z.object({
        id: objectIdSchema,
    }),
});

export const updateNoteSchema = z.object({
    params: z.object({
        id: objectIdSchema,
    }),

    body: updateNoteFieldsSchema,
});

export const listNotesSchema = z.object({
    query: z.object({
        search: z
            .string()
            .trim()
            .max(
                100,
                "Search cannot exceed 100 characters",
            )
            .optional(),

        tag: z
            .string()
            .trim()
            .toLowerCase()
            .max(
                30,
                "Tag cannot exceed 30 characters",
            )
            .optional(),

        sort: z
            .enum([
                "updated_desc",
                "updated_asc",
                "created_desc",
                "created_asc",
                "title_asc",
                "title_desc",
            ])
            .default("updated_desc"),

        page: z.coerce
            .number()
            .int()
            .positive()
            .default(1),

        limit: z.coerce
            .number()
            .int()
            .min(1)
            .max(50)
            .default(10),
    }),
});

export type CreateNoteInput = z.infer<
    typeof createNoteSchema
>["body"];

export type UpdateNoteInput = z.infer<
    typeof updateNoteSchema
>["body"];

export type ListNotesQuery = z.infer<
    typeof listNotesSchema
>["query"];

export interface NoteIdParams {
    id: string;
}
