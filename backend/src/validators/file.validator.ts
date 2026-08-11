import { z } from "zod";

import {
    normalizeTags,
} from "../utils/normalizeTags.js";

const fileIdParamsSchema = z.object({
    fileId: z
        .string()
        .regex(
            /^[a-f\d]{24}$/i,
            "Invalid file ID",
        ),
});

const listFilesQuerySchema = z.object({
    search: z
        .string()
        .trim()
        .max(100)
        .optional(),

    tag: z
        .string()
        .trim()
        .toLowerCase()
        .max(30)
        .optional(),

    sort: z
        .enum([
            "created_desc",
            "created_asc",
            "name_asc",
            "name_desc",
            "size_asc",
            "size_desc",
        ])
        .default("created_desc"),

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
});

const updateFileMetadataBodySchema =
    z
        .object({
            tags: z
                .array(
                    z
                        .string()
                        .trim()
                        .min(1)
                        .max(30),
                )
                .max(10)
                .optional(),

            description: z
                .string()
                .trim()
                .max(1000)
                .optional(),
        })
        .refine(
            (data) =>
                data.tags !==
                undefined ||
                data.description !==
                undefined,
            {
                message:
                    "At least one field must be provided",
            },
        );

const uploadTagsSchema = z
    .string()
    .trim()
    .max(400)
    .optional()
    .transform((value) =>
        normalizeTags(
            value
                ? value.split(",")
                : [],
        ),
    )
    .refine(
        (tags) => tags.length <= 10,
        "Files can contain up to 10 tags",
    )
    .refine(
        (tags) =>
            tags.every(
                (tag) =>
                    tag.length >= 1 &&
                    tag.length <= 30,
            ),
        "Each tag must contain 1 to 30 characters",
    );

const uploadFileBodySchema = z.object({
    tags: uploadTagsSchema,

    description: z
        .string()
        .trim()
        .max(1000)
        .default(""),
});

export const listFilesSchema = z.object({
    query: listFilesQuerySchema,
});

export const fileIdSchema = z.object({
    params: fileIdParamsSchema,
});

export const updateFileMetadataSchema =
    z.object({
        params: fileIdParamsSchema,
        body:
            updateFileMetadataBodySchema,
    });

export const uploadFileSchema = z.object({
    body: uploadFileBodySchema,
});

export type FileIdParams = z.infer<
    typeof fileIdParamsSchema
>;

export type ListFilesQuery = z.infer<
    typeof listFilesQuerySchema
>;

export type UpdateFileMetadataInput =
    z.infer<
        typeof updateFileMetadataBodySchema
    >;

export type UploadFileInput = z.infer<
    typeof uploadFileBodySchema
>;