import type {
    Server,
} from "node:http";

import {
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
    deleteObject,
} from "../src/services/s3.service.js";
import {
    createAccessToken,
} from "../src/services/token.service.js";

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

interface DownloadResponse {
    download: {
        url: string;
        expiresAt: string;
    };
}

function assert(
    condition: unknown,
    message: string,
): asserts condition {
    if (!condition) {
        throw new Error(message);
    }
}

async function readJson<T>(
    response: Response,
): Promise<ApiResponse<T>> {
    return await response.json() as
        ApiResponse<T>;
}

function isS3NotFound(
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
        $metadata?: {
            httpStatusCode?: number;
        };
    };

    return (
        candidate.name === "NotFound" ||
        candidate.$metadata
            ?.httpStatusCode === 403 ||
        candidate.$metadata
            ?.httpStatusCode === 404
    );
}

async function main(): Promise<void> {
    let server:
        Server |
        undefined;

    let ownerId:
        string |
        undefined;

    let otherUserId:
        string |
        undefined;

    let uploadedS3Key:
        string |
        undefined;

    let fileDeleted = false;

    const runId =
        crypto.randomUUID();

    const ownerEmail =
        `lifecycle-owner-${runId}@test.local`;

    const otherEmail =
        `lifecycle-other-${runId}@test.local`;

    try {
        const {
            bucketName,
        } = getS3Configuration();

        await connectToDatabase();

        const owner =
            await User.create({
                name:
                    "Lifecycle Owner",

                email:
                    ownerEmail,

                passwordHash:
                    "test-password-hash",
            });

        ownerId = owner.id;

        const otherUser =
            await User.create({
                name:
                    "Lifecycle Other",

                email:
                    otherEmail,

                passwordHash:
                    "test-password-hash",
            });

        otherUserId =
            otherUser.id;

        const ownerToken =
            createAccessToken(
                owner.id,
            );

        const otherToken =
            createAccessToken(
                otherUser.id,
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

        const fileContent =
            "Cloud Notes Day 9 lifecycle test.";

        const uploadForm =
            new FormData();

        uploadForm.append(
            "file",
            new Blob(
                [fileContent],
                {
                    type:
                        "text/plain",
                },
            ),
            "day-9-download.txt",
        );

        uploadForm.append(
            "tags",
            "day9, download",
        );

        uploadForm.append(
            "description",
            "Temporary lifecycle test",
        );

        const uploadResponse =
            await fetch(
                `${baseUrl}/files`,
                {
                    method: "POST",

                    headers: {
                        Authorization:
                            `Bearer ${ownerToken}`,
                    },

                    body:
                        uploadForm,
                },
            );

        const uploadBody =
            await readJson<{
                file:
                UploadedFile;
            }>(uploadResponse);

        assert(
            uploadResponse.status ===
            201,
            `Upload failed: ${uploadBody.message}`,
        );

        const fileId =
            uploadBody.data.file.id;

        const metadata =
            await StoredFile.findOne({
                _id:
                    fileId,
                userId:
                    owner._id,
            }).lean();

        assert(
            metadata,
            "Upload metadata was not created",
        );

        uploadedS3Key =
            metadata.s3Key;

        const unauthorizedDownload =
            await fetch(
                `${baseUrl}/files/${fileId}/download`,
            );

        assert(
            unauthorizedDownload.status ===
            401,
            "Unauthenticated download should return 401",
        );

        const crossUserDownload =
            await fetch(
                `${baseUrl}/files/${fileId}/download`,
                {
                    headers: {
                        Authorization:
                            `Bearer ${otherToken}`,
                    },
                },
            );

        assert(
            crossUserDownload.status ===
            404,
            "Cross-user download should return 404",
        );

        const downloadResponse =
            await fetch(
                `${baseUrl}/files/${fileId}/download`,
                {
                    headers: {
                        Authorization:
                            `Bearer ${ownerToken}`,
                    },
                },
            );

        const downloadBody =
            await readJson<DownloadResponse>(
                downloadResponse,
            );

        assert(
            downloadResponse.status ===
            200,
            `Download URL request failed: ${downloadBody.message}`,
        );

        assert(
            downloadBody.data.download.url
                .startsWith("https://"),
            "Download URL should use HTTPS",
        );

        assert(
            Date.parse(
                downloadBody.data.download.expiresAt,
            ) > Date.now(),
            "Download expiration should be in the future",
        );

        const objectResponse =
            await fetch(
                downloadBody.data.download.url,
            );

        assert(
            objectResponse.status ===
            200,
            "Presigned URL should return the object",
        );

        const downloadedContent =
            await objectResponse.text();

        assert(
            downloadedContent ===
            fileContent,
            "Downloaded content does not match upload",
        );

        const contentDisposition =
            objectResponse.headers.get(
                "content-disposition",
            );

        assert(
            contentDisposition
                ?.includes(
                    "attachment",
                ),
            "Download should use attachment disposition",
        );

        assert(
            contentDisposition
                ?.includes(
                    "day-9-download.txt",
                ),
            "Download should include the original filename",
        );

        const crossUserDelete =
            await fetch(
                `${baseUrl}/files/${fileId}`,
                {
                    method:
                        "DELETE",

                    headers: {
                        Authorization:
                            `Bearer ${otherToken}`,
                    },
                },
            );

        assert(
            crossUserDelete.status ===
            404,
            "Cross-user deletion should return 404",
        );

        const deleteResponse =
            await fetch(
                `${baseUrl}/files/${fileId}`,
                {
                    method:
                        "DELETE",

                    headers: {
                        Authorization:
                            `Bearer ${ownerToken}`,
                    },
                },
            );

        assert(
            deleteResponse.status ===
            200,
            "Owner deletion should return 200",
        );

        fileDeleted = true;

        const deletedMetadata =
            await StoredFile.findById(
                fileId,
            ).lean();

        assert(
            !deletedMetadata,
            "MongoDB metadata should be deleted",
        );

        let objectIsMissing = false;

        try {
            await getS3Client().send(
                new HeadObjectCommand({
                    Bucket:
                        bucketName,
                    Key:
                        uploadedS3Key,
                }),
            );
        } catch (error) {
            objectIsMissing =
                isS3NotFound(
                    error,
                );
        }

        assert(
            objectIsMissing,
            "S3 object should be deleted",
        );

        const downloadAfterDelete =
            await fetch(
                `${baseUrl}/files/${fileId}/download`,
                {
                    headers: {
                        Authorization:
                            `Bearer ${ownerToken}`,
                    },
                },
            );

        assert(
            downloadAfterDelete.status ===
            404,
            "Deleted file download should return 404",
        );

        const secondDelete =
            await fetch(
                `${baseUrl}/files/${fileId}`,
                {
                    method:
                        "DELETE",

                    headers: {
                        Authorization:
                            `Bearer ${ownerToken}`,
                    },
                },
            );

        assert(
            secondDelete.status ===
            404,
            "Repeated deletion should return 404",
        );

        console.log(
            "File lifecycle smoke test passed",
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

        if (
            uploadedS3Key &&
            !fileDeleted
        ) {
            try {
                await deleteObject(
                    uploadedS3Key,
                );
            } catch (error) {
                console.error(
                    "Lifecycle test S3 cleanup failed:",
                    error,
                );
            }
        }

        const userIds = [
            ownerId,
            otherUserId,
        ].filter(
            (
                value,
            ): value is string =>
                value !== undefined,
        );

        if (userIds.length > 0) {
            await StoredFile.deleteMany({
                userId: {
                    $in:
                        userIds,
                },
            });
        }

        await User.deleteMany({
            email: {
                $in: [
                    ownerEmail,
                    otherEmail,
                ],
            },
        });

        await disconnectFromDatabase();
    }
}

main().catch(
    (error: unknown) => {
        console.error(
            "File lifecycle smoke test failed",
        );

        console.error(error);

        process.exitCode = 1;
    },
);
