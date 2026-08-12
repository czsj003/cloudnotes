import type {
    QueryFilter,
    SortOrder,
} from "mongoose";

import {
    StoredFile,
    type IStoredFile,
} from "../models/StoredFile.js";
import type {
    Pagination,
} from "../types/pagination.js";
import {
    toFileStorageRecord,
    toPublicFile,
    type CreateFileMetadataInput,
    type FileStorageRecord,
    type PublicFile,
} from "../types/file.js";
import { ApiError } from "../utils/ApiError.js";
import {
    escapeRegex,
} from "../utils/escapeRegex.js";
import type {
    ListFilesQuery,
    UpdateFileMetadataInput,
} from "../validators/file.validator.js";

interface FileListResult {
    files: PublicFile[];
    pagination: Pagination;
}

const sortOptions: Record<
    ListFilesQuery["sort"],
    Record<string, SortOrder>
> = {
    created_desc: {
        createdAt: -1,
        _id: -1,
    },

    created_asc: {
        createdAt: 1,
        _id: 1,
    },

    name_asc: {
        originalName: 1,
        _id: 1,
    },

    name_desc: {
        originalName: -1,
        _id: -1,
    },

    size_asc: {
        sizeBytes: 1,
        _id: 1,
    },

    size_desc: {
        sizeBytes: -1,
        _id: -1,
    },
};

export async function createFileMetadata(
    userId: string,
    input: CreateFileMetadataInput,
): Promise<PublicFile> {
    const file = await StoredFile.create({
        userId,
        originalName:
            input.originalName,
        storedName:
            input.storedName,
        mimeType:
            input.mimeType,
        extension:
            input.extension,
        sizeBytes:
            input.sizeBytes,
        s3Key:
            input.s3Key,
        tags:
            input.tags ?? [],
        description:
            input.description ?? "",
    });

    return toPublicFile(file);
}

export async function listFiles(
    userId: string,
    query: ListFilesQuery,
): Promise<FileListResult> {
    const filter:
        QueryFilter<IStoredFile> = {
        userId,
    };

    if (query.tag) {
        filter.tags = query.tag;
    }

    if (query.search) {
        const searchExpression =
            new RegExp(
                escapeRegex(
                    query.search,
                ),
                "i",
            );

        filter.$or = [
            {
                originalName:
                    searchExpression,
            },
            {
                description:
                    searchExpression,
            },
            {
                tags:
                    searchExpression,
            },
        ];
    }

    const skip =
        (query.page - 1) *
        query.limit;

    const [
        files,
        totalItems,
    ] = await Promise.all([
        StoredFile.find(filter)
            .sort(
                sortOptions[
                query.sort
                ],
            )
            .skip(skip)
            .limit(query.limit)
            .lean(),

        StoredFile.countDocuments(
            filter,
        ),
    ]);

    const totalPages =
        totalItems === 0
            ? 0
            : Math.ceil(
                totalItems /
                query.limit,
            );

    return {
        files:
            files.map(
                toPublicFile,
            ),

        pagination: {
            page:
                query.page,
            limit:
                query.limit,
            totalItems,
            totalPages,
            hasNextPage:
                query.page <
                totalPages,
            hasPreviousPage:
                query.page > 1,
        },
    };
}

export async function getFileById(
    userId: string,
    fileId: string,
): Promise<PublicFile> {
    const file =
        await StoredFile.findOne({
            _id: fileId,
            userId,
        }).lean();

    if (!file) {
        throw new ApiError(
            404,
            "File not found",
        );
    }

    return toPublicFile(file);
}

export async function getFileStorageRecord(
    userId: string,
    fileId: string,
): Promise<FileStorageRecord> {
    const file =
        await StoredFile.findOne({
            _id: fileId,
            userId,
        })
            .select(
                [
                    "originalName",
                    "mimeType",
                    "sizeBytes",
                    "s3Key",
                ].join(" "),
            )
            .lean();

    if (!file) {
        throw new ApiError(
            404,
            "File not found",
        );
    }

    return toFileStorageRecord(
        file,
    );
}

export async function updateFileMetadata(
    userId: string,
    fileId: string,
    input: UpdateFileMetadataInput,
): Promise<PublicFile> {
    const file =
        await StoredFile
            .findOneAndUpdate(
                {
                    _id: fileId,
                    userId,
                },
                {
                    $set: input,
                },
                {
                    returnDocument:
                        "after",
                    runValidators: true,
                },
            )
            .lean();

    if (!file) {
        throw new ApiError(
            404,
            "File not found",
        );
    }

    return toPublicFile(file);
}

export async function deleteFileMetadata(
    userId: string,
    fileId: string,
    expectedS3Key?: string,
): Promise<void> {
    const filter:
        QueryFilter<IStoredFile> = {
        _id: fileId,
        userId,
    };

    if (expectedS3Key) {
        filter.s3Key =
            expectedS3Key;
    }

    const result =
        await StoredFile.deleteOne(
            filter,
        );

    if (
        result.deletedCount !== 1
    ) {
        throw new ApiError(
            409,
            "File metadata changed during deletion",
        );
    }
}