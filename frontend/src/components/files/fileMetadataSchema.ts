import { z } from "zod";

import {
    parseTags,
} from "../../utils/parseTags";

export const fileMetadataSchema =
    z.object({
        tags: z
            .string()
            .refine(
                (value) =>
                    parseTags(value)
                        .length <= 10,
                "Use no more than 10 tags",
            )
            .refine(
                (value) =>
                    parseTags(value)
                        .every(
                            (tag) =>
                                tag.length <=
                                30,
                        ),
                "Each tag must contain no more than 30 characters",
            ),

        description: z
            .string()
            .trim()
            .max(
                1000,
                "Description cannot exceed 1000 characters",
            ),
    });

export type FileMetadataFormValues =
    z.infer<
        typeof fileMetadataSchema
    >;