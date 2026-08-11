import {
    createHash,
} from "node:crypto";

import {
    DeleteObjectCommand,
    PutObjectCommand,
} from "@aws-sdk/client-s3";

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

function createChecksum(
    body: Buffer,
): string {
    return createHash("sha256")
        .update(body)
        .digest("base64");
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
                Bucket: bucketName,
                Key: input.key,
                Body: input.body,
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

export async function deleteObject(
    key: string,
): Promise<void> {
    const {
        bucketName,
    } = getS3Configuration();

    await getS3Client().send(
        new DeleteObjectCommand({
            Bucket: bucketName,
            Key: key,
        }),
    );
}