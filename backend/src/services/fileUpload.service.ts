import {
    Types,
} from "mongoose";

import { User } from "../models/User.js";
import { StoredFile } from "../models/StoredFile.js";
import {
    createFileMetadata,
} from "./file.service.js";
import {
    deleteObject,
    uploadObject,
} from "./s3.service.js";
import type {
    PublicFile,
} from "../types/file.js";
import { ApiError } from "../utils/ApiError.js";
import {
    generateFileKey,
} from "../utils/fileKey.js";
import {
    validateFileContent,
} from "../utils/validateFileContent.js";
import type {
    UploadFileInput,
} from "../validators/file.validator.js";

async function getStorageUsage(
    userId: string,
): Promise<{
    usedBytes: number;
    limitBytes: number;
}> {
    const user = await User.findById(
        userId,
    )
        .select("storageLimitBytes")
        .lean();

    if (!user) {
        throw new ApiError(
            401,
            "The authenticated user no longer exists",
        );
    }

    const result =
        await StoredFile.aggregate<{
            usedBytes: number;
        }>([
            {
                $match: {
                    userId:
                        new Types.ObjectId(
                            userId,
                        ),
                },
            },
            {
                $group: {
                    _id: null,
                    usedBytes: {
                        $sum: "$sizeBytes",
                    },
                },
            },
        ]);

    return {
        usedBytes:
            result[0]?.usedBytes ??
            0,

        limitBytes:
            user.storageLimitBytes,
    };
}

async function ensureStorageCapacity(
    userId: string,
    incomingSize: number,
): Promise<void> {
    const {
        usedBytes,
        limitBytes,
    } = await getStorageUsage(userId);

    if (
        usedBytes + incomingSize >
        limitBytes
    ) {
        throw new ApiError(
            413,
            "Storage limit exceeded",
            {
                usedBytes,
                incomingSize,
                limitBytes,
            },
        );
    }
}

export async function uploadUserFile(
    userId: string,
    file: Express.Multer.File,
    input: UploadFileInput,
): Promise<PublicFile> {
    if (file.size <= 0) {
        throw new ApiError(
            422,
            "Uploaded file is empty",
        );
    }

    const generated =
        generateFileKey(
            userId,
            file.originalname,
        );

    validateFileContent(
        file,
        generated.extension,
    );

    await ensureStorageCapacity(
        userId,
        file.size,
    );

    await uploadObject({
        key: generated.s3Key,
        body: file.buffer,
        contentType:
            file.mimetype,
        userId,
    });

    try {
        return await createFileMetadata(
            userId,
            {
                originalName:
                    generated.originalName,

                storedName:
                    generated.storedName,

                mimeType:
                    file.mimetype,

                extension:
                    generated.extension,

                sizeBytes:
                    file.size,

                s3Key:
                    generated.s3Key,

                tags:
                    input.tags,

                description:
                    input.description,
            },
        );
    } catch (error) {
        try {
            await deleteObject(
                generated.s3Key,
            );
        } catch (
        rollbackError
        ) {
            console.error(
                "Failed to roll back S3 object:",
                rollbackError,
            );
        }

        throw error;
    }
}
