import {
    createHash,
} from "node:crypto";

import {
    DeleteObjectCommand,
    GetObjectCommand,
    HeadObjectCommand,
    PutObjectCommand,
} from "@aws-sdk/client-s3";
import {
    getSignedUrl,
} from "@aws-sdk/s3-request-presigner";

import {
    env,
} from "../config/env.js";
import {
    getS3Client,
    getS3Configuration,
} from "../config/s3.js";
import { ApiError } from "../utils/ApiError.js";

interface UploadObjectInput {
    key: string;
    body: Buffer;
    contentType: string;
    userId: string;
}

interface CreatePresignedDownloadInput {
    key: string;
    contentType: string;
    contentDisposition: string;
}

interface PresignedDownloadResult {
    url: string;
    expiresAt: string;
}

function createChecksum(
    body: Buffer,
): string {
    return createHash("sha256")
        .update(body)
        .digest("base64");
}

function isMissingObjectError(
    error: unknown,
): boolean {
    if (
        typeof error !== "object" ||
        error === null
    ) {
        return false;
    }

    const candidate = error as {
        name?: string;
        Code?: string;
        $metadata?: {
            httpStatusCode?: number;
        };
    };

    return (
        candidate.name === "NotFound" ||
        candidate.name === "NoSuchKey" ||
        candidate.Code === "NoSuchKey" ||
        candidate.$metadata
            ?.httpStatusCode === 403 ||
        candidate.$metadata
            ?.httpStatusCode === 404
    );
}

export async function uploadObject(
    input: UploadObjectInput,
): Promise<void> {
    const {
        bucketName,
    } = getS3Configuration();

    try {
        await getS3Client().send(
            new PutObjectCommand({
                Bucket:
                    bucketName,
                Key:
                    input.key,
                Body:
                    input.body,
                ContentType:
                    input.contentType,
                ContentLength:
                    input.body.length,
                ChecksumSHA256:
                    createChecksum(
                        input.body,
                    ),
                ServerSideEncryption:
                    "AES256",
                Metadata: {
                    "user-id":
                        input.userId,
                },
            }),
        );
    } catch (error) {
        console.error(
            "S3 upload failed:",
            error,
        );

        throw new ApiError(
            502,
            "Unable to store the file",
        );
    }
}

export async function createPresignedDownloadUrl(
    input: CreatePresignedDownloadInput,
): Promise<PresignedDownloadResult> {
    const {
        bucketName,
    } = getS3Configuration();

    try {
        await getS3Client().send(
            new HeadObjectCommand({
                Bucket:
                    bucketName,
                Key:
                    input.key,
            }),
        );

        const command =
            new GetObjectCommand({
                Bucket:
                    bucketName,
                Key:
                    input.key,

                ResponseContentType:
                    input.contentType,

                ResponseContentDisposition:
                    input.contentDisposition,
            });

        const url =
            await getSignedUrl(
                getS3Client(),
                command,
                {
                    expiresIn:
                        env.DOWNLOAD_URL_EXPIRES_IN_SECONDS,
                },
            );

        const expiresAt =
            new Date(
                Date.now() +
                env.DOWNLOAD_URL_EXPIRES_IN_SECONDS *
                1000,
            ).toISOString();

        return {
            url,
            expiresAt,
        };
    } catch (error) {
        if (
            isMissingObjectError(
                error,
            )
        ) {
            throw new ApiError(
                404,
                "Stored file object not found",
            );
        }

        console.error(
            "S3 download URL generation failed:",
            error,
        );

        throw new ApiError(
            502,
            "Unable to prepare the file download",
        );
    }
}

export async function deleteObject(
    key: string,
): Promise<void> {
    const {
        bucketName,
    } = getS3Configuration();

    try {
        await getS3Client().send(
            new DeleteObjectCommand({
                Bucket:
                    bucketName,
                Key:
                    key,
            }),
        );
    } catch (error) {
        console.error(
            "S3 deletion failed:",
            error,
        );

        throw new ApiError(
            502,
            "Unable to delete the stored file",
        );
    }
}
