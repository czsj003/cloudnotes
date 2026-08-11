import type {
    Server,
} from "node:http";

import {
    DeleteObjectCommand,
    HeadObjectCommand,
} from "@aws-sdk/client-s3";

import app from "../src/app.js";
import {
    connectToDatabase,
    disconnectFromDatabase,
} from "../src/config/database.js";
import {
    getS3Client,
    getS3Configuration,
} from "../src/config/s3.js";
import {
    StoredFile,
} from "../src/models/StoredFile.js";
import {
    User,
} from "../src/models/User.js";
import {
    createAccessToken,
} from "../src/services/token.service.js";
import { env } from "../src/config/env.js";

interface ApiResponse<T> {
    success: boolean;
    message: string;
    data: T;
}

interface UploadedFile {
    id: string;
    originalName: string;
    mimeType: string;
    extension: string;
    sizeBytes: number;
    tags: string[];
    description: string;
    createdAt: string;
    updatedAt: string;
}

function assert(
    condition: unknown,
    message: string,
): asserts condition {
    if (!condition) {
        throw new Error(message);
    }
}

async function main(): Promise<void> {
    let server:
        Server |
        undefined;

    let uploadedS3Key:
        string |
        undefined;

    let testUserId:
        string |
        undefined;

    const runId =
        crypto.randomUUID();

    const email =
        `upload-${runId}@test.local`;

    try {
        const {
            bucketName,
        } = getS3Configuration();

        await connectToDatabase();

        const user =
            await User.create({
                name:
                    "Upload Test User",

                email,

                passwordHash:
                    "test-password-hash",
            });

        testUserId = user.id;

        const token =
            createAccessToken(
                user.id,
            );

        server = app.listen(0);

        await new Promise<void>(
            (resolve) => {
                server?.once(
                    "listening",
                    resolve,
                );
            },
        );

        const address =
            server.address();

        assert(
            address &&
            typeof address ===
            "object",
            "Test server did not start",
        );

        const baseUrl =
            `http://127.0.0.1:${address.port}/api`;

        const unauthorizedForm =
            new FormData();

        unauthorizedForm.append(
            "file",
            new Blob(
                ["unauthorized"],
                {
                    type:
                        "text/plain",
                },
            ),
            "unauthorized.txt",
        );

        const unauthorizedResponse =
            await fetch(
                `${baseUrl}/files`,
                {
                    method: "POST",
                    body:
                        unauthorizedForm,
                },
            );

        assert(
            unauthorizedResponse.status ===
            401,
            "Unauthenticated upload should return 401",
        );

        const unsupportedForm =
            new FormData();

        unsupportedForm.append(
            "file",
            new Blob(
                ["not executable"],
                {
                    type:
                        "application/x-msdownload",
                },
            ),
            "dangerous.exe",
        );

        const unsupportedResponse =
            await fetch(
                `${baseUrl}/files`,
                {
                    method: "POST",

                    headers: {
                        Authorization:
                            `Bearer ${token}`,
                    },

                    body:
                        unsupportedForm,
                },
            );

        assert(
            unsupportedResponse.status ===
                415,
            "Unsupported upload should return 415",
        );

        const missingFileForm =
            new FormData();

        missingFileForm.append(
            "description",
            "Missing file test",
        );

        const missingFileResponse =
            await fetch(
                `${baseUrl}/files`,
                {
                    method: "POST",
                    headers: {
                        Authorization:
                            `Bearer ${token}`,
                    },
                    body:
                        missingFileForm,
                },
            );

        assert(
            missingFileResponse.status ===
                422,
            "Missing file should return 422",
        );

        const wrongFieldForm =
            new FormData();

        wrongFieldForm.append(
            "document",
            new Blob(
                ["wrong field"],
                {
                    type:
                        "text/plain",
                },
            ),
            "wrong-field.txt",
        );

        const wrongFieldResponse =
            await fetch(
                `${baseUrl}/files`,
                {
                    method: "POST",
                    headers: {
                        Authorization:
                            `Bearer ${token}`,
                    },
                    body:
                        wrongFieldForm,
                },
            );

        assert(
            wrongFieldResponse.status ===
                422,
            "Unexpected file field should return 422",
        );

        const disguisedExtensionForm =
            new FormData();

        disguisedExtensionForm.append(
            "file",
            new Blob(
                ["not executable"],
                {
                    type:
                        "text/plain",
                },
            ),
            "dangerous.exe",
        );

        const disguisedExtensionResponse =
            await fetch(
                `${baseUrl}/files`,
                {
                    method: "POST",
                    headers: {
                        Authorization:
                            `Bearer ${token}`,
                    },
                    body:
                        disguisedExtensionForm,
                },
            );

        assert(
            disguisedExtensionResponse.status ===
                415,
            "Unsupported extension should return 415",
        );

        const oversizedForm =
            new FormData();

        oversizedForm.append(
            "file",
            new Blob(
                [
                    Buffer.alloc(
                        env.MAX_FILE_SIZE_BYTES + 1,
                    ),
                ],
                {
                    type:
                        "text/plain",
                },
            ),
            "oversized.txt",
        );

        const oversizedResponse =
            await fetch(
                `${baseUrl}/files`,
                {
                    method: "POST",
                    headers: {
                        Authorization:
                            `Bearer ${token}`,
                    },
                    body:
                        oversizedForm,
                },
            );

        assert(
            oversizedResponse.status ===
                413,
            "Oversized file should return 413",
        );

        const uploadText =
            "Cloud Notes Day 8 S3 upload test.";

        const uploadForm =
            new FormData();

        uploadForm.append(
            "file",
            new Blob(
                [uploadText],
                {
                    type:
                        "text/plain",
                },
            ),
            "day-8-test.txt",
        );

        uploadForm.append(
            "tags",
            "AWS, Test, aws",
        );

        uploadForm.append(
            "description",
            "Temporary Day 8 upload test",
        );

        const uploadResponse =
            await fetch(
                `${baseUrl}/files`,
                {
                    method: "POST",

                    headers: {
                        Authorization:
                            `Bearer ${token}`,
                    },

                    body:
                        uploadForm,
                },
            );

        const uploadBody =
            await uploadResponse
                .json() as
            ApiResponse<{
                file:
                UploadedFile;
            }>;

        assert(
            uploadResponse.status ===
            201,
            `Upload should return 201: ${uploadBody.message}`,
        );

        assert(
            uploadBody.data.file
                .originalName ===
            "day-8-test.txt",
            "Uploaded filename is incorrect",
        );

        assert(
            uploadBody.data.file
                .tags.length === 2,
            "Upload tags should be deduplicated",
        );

        assert(
            uploadBody.data.file
                .tags.includes("aws"),
            "Upload tags should be lowercase",
        );

        assert(
            !(
                "s3Key" in
                uploadBody.data.file
            ),
            "Public response must not expose s3Key",
        );

        const metadata =
            await StoredFile.findOne({
                userId:
                    user._id,

                originalName:
                    "day-8-test.txt",
            }).lean();

        assert(
            metadata,
            "MongoDB metadata was not created",
        );

        uploadedS3Key =
            metadata.s3Key;

        await getS3Client().send(
            new HeadObjectCommand({
                Bucket:
                    bucketName,

                Key:
                    uploadedS3Key,
            }),
        );

        assert(
            metadata.sizeBytes ===
                Buffer.byteLength(
                uploadText,
            ),
            "Stored size does not match upload",
        );

        await User.updateOne(
            {
                _id: user._id,
            },
            {
                $set: {
                    storageLimitBytes:
                        metadata.sizeBytes,
                },
            },
        );

        const quotaForm =
            new FormData();

        quotaForm.append(
            "file",
            new Blob(
                ["over quota"],
                {
                    type:
                        "text/plain",
                },
            ),
            "over-quota.txt",
        );

        const quotaResponse =
            await fetch(
                `${baseUrl}/files`,
                {
                    method: "POST",
                    headers: {
                        Authorization:
                            `Bearer ${token}`,
                    },
                    body:
                        quotaForm,
                },
            );

        assert(
            quotaResponse.status ===
                413,
            "Storage quota overflow should return 413",
        );

        console.log(
            "Upload smoke test passed",
        );
    } finally {
        if (server) {
            await new Promise<void>(
                (
                    resolve,
                    reject,
                ) => {
                    server?.close(
                        (error) => {
                            if (error) {
                                reject(
                                    error,
                                );

                                return;
                            }

                            resolve();
                        },
                    );
                },
            );
        }

        if (uploadedS3Key) {
            const {
                bucketName,
            } =
                getS3Configuration();

            await getS3Client().send(
                new DeleteObjectCommand({
                    Bucket:
                        bucketName,

                    Key:
                        uploadedS3Key,
                }),
            );
        }

        if (testUserId) {
            await StoredFile.deleteMany({
                userId: testUserId,
            });
        }

        await User.deleteMany({
            email,
        });

        await disconnectFromDatabase();
    }
}

main().catch(
    (error: unknown) => {
        console.error(
            "Upload smoke test failed",
        );

        console.error(error);

        process.exitCode = 1;
    },
);
