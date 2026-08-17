import type {
    Server,
} from "node:http";

import mongoose from "mongoose";

import app from "../src/app.js";
import {
    connectToDatabase,
    disconnectFromDatabase,
} from "../src/config/database.js";
import {
    Note,
} from "../src/models/Note.js";
import {
    StoredFile,
} from "../src/models/StoredFile.js";
import {
    User,
} from "../src/models/User.js";
import {
    createAccessToken,
} from "../src/services/token.service.js";

interface ApiResponse<T> {
    success: boolean;
    message: string;
    data: T;
}

interface DashboardResponse {
    summary: {
        notesCount: number;
        filesCount: number;
        storageUsedBytes: number;
        storageLimitBytes: number;
        storageRemainingBytes: number;
        storageUsagePercentage: number;
    };

    recentNotes: Array<{
        id: string;
        title: string;
        content: string;
        tags: string[];
        createdAt: string;
        updatedAt: string;
    }>;

    recentFiles: Array<{
        id: string;
        originalName: string;
        mimeType: string;
        extension: string;
        sizeBytes: number;
        tags: string[];
        description: string;
        createdAt: string;
        updatedAt: string;
    }>;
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
    return (
        await response.json()
    ) as ApiResponse<T>;
}

async function closeServer(
    server: Server,
): Promise<void> {
    await new Promise<void>(
        (
            resolve,
            reject,
        ) => {
            server.close(
                (error) => {
                    if (error) {
                        reject(error);
                        return;
                    }

                    resolve();
                },
            );
        },
    );
}

async function main(): Promise<void> {
    let server:
        Server |
        undefined;

    const runId =
        crypto.randomUUID();

    const ownerEmail =
        `dashboard-owner-${runId}@test.local`;

    const otherEmail =
        `dashboard-other-${runId}@test.local`;

    try {
        await connectToDatabase();

        const owner =
            await User.create({
                name:
                    "Dashboard Owner",

                email:
                    ownerEmail,

                passwordHash:
                    "test-password-hash",

                storageLimitBytes:
                    1_000_000,
            });

        const otherUser =
            await User.create({
                name:
                    "Other Dashboard User",

                email:
                    otherEmail,

                passwordHash:
                    "test-password-hash",
            });

        await Note.insertMany([
            {
                userId:
                    owner._id,

                title:
                    "Older dashboard note",

                content:
                    "Older note content",

                tags: [
                    "dashboard",
                ],

                createdAt:
                    new Date(
                        "2026-08-10T10:00:00.000Z",
                    ),

                updatedAt:
                    new Date(
                        "2026-08-10T10:00:00.000Z",
                    ),
            },
            {
                userId:
                    owner._id,

                title:
                    "Newest dashboard note",

                content:
                    "Newest note content",

                tags: [
                    "recent",
                ],

                createdAt:
                    new Date(
                        "2026-08-11T10:00:00.000Z",
                    ),

                updatedAt:
                    new Date(
                        "2026-08-12T10:00:00.000Z",
                    ),
            },
            {
                userId:
                    otherUser._id,

                title:
                    "Private other-user note",

                content:
                    "Must not appear",

                tags: [
                    "private",
                ],
            },
        ]);

        await StoredFile.insertMany([
            {
                userId:
                    owner._id,

                originalName:
                    "older-file.pdf",

                storedName:
                    `${runId}-older-file.pdf`,

                mimeType:
                    "application/pdf",

                extension:
                    "pdf",

                sizeBytes:
                    200_000,

                s3Key:
                    `dashboard-test/${runId}/older-file.pdf`,

                tags: [
                    "dashboard",
                ],

                description:
                    "Older dashboard file",

                createdAt:
                    new Date(
                        "2026-08-10T10:00:00.000Z",
                    ),

                updatedAt:
                    new Date(
                        "2026-08-10T10:00:00.000Z",
                    ),
            },
            {
                userId:
                    owner._id,

                originalName:
                    "newest-file.txt",

                storedName:
                    `${runId}-newest-file.txt`,

                mimeType:
                    "text/plain",

                extension:
                    "txt",

                sizeBytes:
                    300_000,

                s3Key:
                    `dashboard-test/${runId}/newest-file.txt`,

                tags: [
                    "recent",
                ],

                description:
                    "Newest dashboard file",

                createdAt:
                    new Date(
                        "2026-08-12T10:00:00.000Z",
                    ),

                updatedAt:
                    new Date(
                        "2026-08-12T10:00:00.000Z",
                    ),
            },
            {
                userId:
                    otherUser._id,

                originalName:
                    "private-file.pdf",

                storedName:
                    `${runId}-private-file.pdf`,

                mimeType:
                    "application/pdf",

                extension:
                    "pdf",

                sizeBytes:
                    900_000,

                s3Key:
                    `dashboard-test/${runId}/private-file.pdf`,

                tags: [
                    "private",
                ],

                description:
                    "Must not appear",
            },
        ]);

        const ownerToken =
            createAccessToken(
                owner.id,
            );

        server =
            app.listen(0);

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

        const unauthorizedResponse =
            await fetch(
                `${baseUrl}/dashboard`,
            );

        assert(
            unauthorizedResponse.status ===
            401,
            "Unauthenticated dashboard request should return 401",
        );

        const response =
            await fetch(
                `${baseUrl}/dashboard`,
                {
                    headers: {
                        Authorization:
                            `Bearer ${ownerToken}`,
                    },
                },
            );

        assert(
            response.status === 200,
            "Dashboard request should return 200",
        );

        const body =
            await readJson<DashboardResponse>(
                response,
            );

        assert(
            body.success,
            "Dashboard response should be successful",
        );

        assert(
            body.data.summary
                .notesCount === 2,
            "Dashboard should count only the owner's notes",
        );

        assert(
            body.data.summary
                .filesCount === 2,
            "Dashboard should count only the owner's files",
        );

        assert(
            body.data.summary
                .storageUsedBytes ===
            500_000,
            "Storage used should equal the owner's file sizes",
        );

        assert(
            body.data.summary
                .storageLimitBytes ===
            1_000_000,
            "Storage limit is incorrect",
        );

        assert(
            body.data.summary
                .storageRemainingBytes ===
            500_000,
            "Storage remaining is incorrect",
        );

        assert(
            body.data.summary
                .storageUsagePercentage ===
            50,
            "Storage percentage should be 50",
        );

        assert(
            body.data.recentNotes
                .length === 2,
            "Dashboard should return two owner notes",
        );

        assert(
            body.data.recentNotes[0]
                ?.title ===
            "Newest dashboard note",
            "Most recently edited note should appear first",
        );

        assert(
            body.data.recentNotes.every(
                (note) =>
                    note.title !==
                    "Private other-user note",
            ),
            "Dashboard exposed another user's note",
        );

        assert(
            body.data.recentFiles
                .length === 2,
            "Dashboard should return two owner files",
        );

        assert(
            body.data.recentFiles[0]
                ?.originalName ===
            "newest-file.txt",
            "Most recently uploaded file should appear first",
        );

        assert(
            body.data.recentFiles.every(
                (file) =>
                    file.originalName !==
                    "private-file.pdf",
            ),
            "Dashboard exposed another user's file",
        );

        assert(
            !(
                "s3Key" in
                body.data.recentFiles[0]
            ),
            "Dashboard must not expose S3 keys",
        );

        console.log(
            "Dashboard smoke test passed",
        );
    } finally {
        if (server) {
            await closeServer(
                server,
            );
        }

        await StoredFile.deleteMany({
            s3Key: {
                $regex: runId,
            },
        });

        await Note.deleteMany({
            userId: {
                $in: await User.find({
                    email: {
                        $in: [
                            ownerEmail,
                            otherEmail,
                        ],
                    },
                }).distinct("_id"),
            },
        });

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
            "Dashboard smoke test failed",
        );

        console.error(error);

        process.exitCode = 1;
    },
);