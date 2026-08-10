import type { Server } from "node:http";

import mongoose from "mongoose";

import app from "../src/app.js";
import {
    connectToDatabase,
    disconnectFromDatabase,
} from "../src/config/database.js";
import { StoredFile } from "../src/models/StoredFile.js";
import { User } from "../src/models/User.js";
import { createAccessToken } from "../src/services/token.service.js";

interface ApiResponse<T> {
    success: boolean;
    message: string;
    data: T;
}

interface PublicFileResponse {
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

interface FileListResponse {
    files: PublicFileResponse[];
    pagination: {
        page: number;
        limit: number;
        totalItems: number;
        totalPages: number;
        hasNextPage: boolean;
        hasPreviousPage: boolean;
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
    return (await response.json()) as ApiResponse<T>;
}

async function main(): Promise<void> {
    let server: Server | undefined;

    const runId = crypto.randomUUID();

    const ownerEmail =
        `files-owner-${runId}@test.local`;

    const otherEmail =
        `files-other-${runId}@test.local`;

    try {
        await connectToDatabase();

        const owner = await User.create({
            name: "Files Owner",
            email: ownerEmail,
            passwordHash: "test-password-hash",
        });

        const otherUser = await User.create({
            name: "Other User",
            email: otherEmail,
            passwordHash: "test-password-hash",
        });

        const ownerToken = createAccessToken(owner.id);

        const otherToken = createAccessToken(otherUser.id);

        const sampleFiles = await StoredFile.insertMany([
            {
                userId: owner._id,
                originalName: "resume.pdf",
                storedName: `${runId}-resume.pdf`,
                mimeType: "application/pdf",
                extension: "pdf",
                sizeBytes: 320_000,
                s3Key:
                    `test/${runId}/resume.pdf`,
                tags: [
                    "Resume",
                    "Job",
                    "resume",
                ],
                description:
                    "Current software developer resume",
            },
            {
                userId: owner._id,
                originalName: "invoice-august.pdf",
                storedName:
                    `${runId}-invoice-august.pdf`,
                mimeType: "application/pdf",
                extension: "pdf",
                sizeBytes: 120_000,
                s3Key:
                    `test/${runId}/invoice-august.pdf`,
                tags: [
                    "finance",
                    "invoice",
                ],
                description:
                    "August invoice",
            },
            {
                userId: owner._id,
                originalName: "project-plan.md",
                storedName:
                    `${runId}-project-plan.md`,
                mimeType: "text/markdown",
                extension: "md",
                sizeBytes: 15_000,
                s3Key:
                    `test/${runId}/project-plan.md`,
                tags: [
                    "project",
                    "planning",
                ],
                description:
                    "Cloud Notes project plan",
            },
            {
                userId: owner._id,
                originalName: "certificate.png",
                storedName:
                    `${runId}-certificate.png`,
                mimeType: "image/png",
                extension: "png",
                sizeBytes: 800_000,
                s3Key:
                    `test/${runId}/certificate.png`,
                tags: [
                    "certificate",
                    "career",
                ],
                description:
                    "Professional certificate",
            },
            {
                userId: owner._id,
                originalName: "typescript-notes.txt",
                storedName:
                    `${runId}-typescript-notes.txt`,
                mimeType: "text/plain",
                extension: "txt",
                sizeBytes: 9_000,
                s3Key:
                    `test/${runId}/typescript-notes.txt`,
                tags: [
                    "typescript",
                    "learning",
                ],
                description:
                    "TypeScript review notes",
            },
            {
                userId: owner._id,
                originalName: "interview-checklist.md",
                storedName:
                    `${runId}-interview-checklist.md`,
                mimeType: "text/markdown",
                extension: "md",
                sizeBytes: 12_000,
                s3Key:
                    `test/${runId}/interview-checklist.md`,
                tags: [
                    "interview",
                    "career",
                ],
                description:
                    "Interview preparation checklist",
            },
            {
                userId: owner._id,
                originalName: "weekly-review.txt",
                storedName:
                    `${runId}-weekly-review.txt`,
                mimeType: "text/plain",
                extension: "txt",
                sizeBytes: 7_000,
                s3Key:
                    `test/${runId}/weekly-review.txt`,
                tags: [
                    "weekly",
                    "journal",
                ],
                description:
                    "Weekly progress review",
            },
        ]);

        const otherFile = await StoredFile.create({
            userId: otherUser._id,
            originalName: "private-file.pdf",
            storedName:
                `${runId}-private-file.pdf`,
            mimeType: "application/pdf",
            extension: "pdf",
            sizeBytes: 50_000,
            s3Key:
                `test/${runId}/private-file.pdf`,
            tags: ["private"],
            description:
                "This belongs to another user",
        });

        server = app.listen(0);

        await new Promise<void>((resolve) => {
            server?.once("listening", resolve);
        });

        const address = server.address();

        assert(
            address &&
            typeof address === "object",
            "Test server did not start",
        );

        const baseUrl =
            `http://127.0.0.1:${address.port}/api`;

        const unauthorizedResponse = await fetch(
            `${baseUrl}/files`,
        );

        assert(
            unauthorizedResponse.status === 401,
            "Unauthenticated file list should return 401",
        );

        const authHeaders = {
            Authorization: `Bearer ${ownerToken}`,
            "Content-Type": "application/json",
        };

        const listResponse = await fetch(
            `${baseUrl}/files?limit=6`,
            {
                headers: authHeaders,
            },
        );

        assert(
            listResponse.status === 200,
            "File list should return 200",
        );

        const listBody =
            await readJson<FileListResponse>(
                listResponse,
            );

        assert(
            listBody.data.files.length === 6,
            "First page should contain 6 files",
        );

        assert(
            listBody.data.pagination.totalItems === 7,
            "Owner should have exactly 7 files",
        );

        assert(
            listBody.data.pagination.totalPages === 2,
            "File list should contain 2 pages",
        );

        assert(
            listBody.data.pagination.hasNextPage,
            "First page should have a next page",
        );

        assert(
            listBody.data.files.every(
                (file) =>
                    file.originalName !==
                    "private-file.pdf",
            ),
            "Owner must not see another user's file",
        );

        const secondPageResponse = await fetch(
            `${baseUrl}/files?page=2&limit=6`,
            {
                headers: authHeaders,
            },
        );

        const secondPageBody =
            await readJson<FileListResponse>(
                secondPageResponse,
            );

        assert(
            secondPageBody.data.files.length === 1,
            "Second page should contain 1 file",
        );

        assert(
            secondPageBody.data.pagination
                .hasPreviousPage,
            "Second page should have a previous page",
        );

        const searchResponse = await fetch(
            `${baseUrl}/files?search=resume`,
            {
                headers: authHeaders,
            },
        );

        const searchBody =
            await readJson<FileListResponse>(
                searchResponse,
            );

        assert(
            searchBody.data.files.length === 1,
            "Resume search should return 1 file",
        );

        assert(
            searchBody.data.files[0]
                ?.originalName === "resume.pdf",
            "Resume search returned the wrong file",
        );

        const tagResponse = await fetch(
            `${baseUrl}/files?tag=project`,
            {
                headers: authHeaders,
            },
        );

        const tagBody =
            await readJson<FileListResponse>(
                tagResponse,
            );

        assert(
            tagBody.data.files.length === 1,
            "Project tag should return 1 file",
        );

        assert(
            tagBody.data.files[0]
                ?.originalName ===
            "project-plan.md",
            "Project tag returned the wrong file",
        );

        const sizeSortResponse = await fetch(
            `${baseUrl}/files?sort=size_asc`,
            {
                headers: authHeaders,
            },
        );

        const sizeSortBody =
            await readJson<FileListResponse>(
                sizeSortResponse,
            );

        assert(
            sizeSortBody.data.files[0]
                ?.originalName ===
            "weekly-review.txt",
            "Smallest file should appear first",
        );

        const nameSortResponse = await fetch(
            `${baseUrl}/files?sort=name_asc`,
            {
                headers: authHeaders,
            },
        );

        const nameSortBody =
            await readJson<FileListResponse>(
                nameSortResponse,
            );

        assert(
            nameSortBody.data.files[0]
                ?.originalName ===
            "certificate.png",
            "Alphabetically first file should appear first",
        );

        const descriptionSearchResponse = await fetch(
            `${baseUrl}/files?search=developer`,
            {
                headers: authHeaders,
            },
        );

        const descriptionSearchBody =
            await readJson<FileListResponse>(
                descriptionSearchResponse,
            );

        assert(
            descriptionSearchBody.data.files.length === 1,
            "Description search should return 1 file",
        );

        const targetFile = sampleFiles[0];

        assert(
            targetFile,
            "Target test file is missing",
        );

        const detailResponse = await fetch(
            `${baseUrl}/files/${targetFile.id}`,
            {
                headers: authHeaders,
            },
        );

        assert(
            detailResponse.status === 200,
            "File detail should return 200",
        );

        const detailBody = await readJson<{
            file: PublicFileResponse;
        }>(detailResponse);

        assert(
            detailBody.data.file.originalName ===
            "resume.pdf",
            "File detail returned the wrong file",
        );

        assert(
            !("s3Key" in detailBody.data.file),
            "Public file response must not expose s3Key",
        );

        assert(
            !("storedName" in detailBody.data.file),
            "Public file response must not expose storedName",
        );

        assert(
            detailBody.data.file.tags.length === 2,
            "Duplicate tags should be removed",
        );

        assert(
            detailBody.data.file.tags.includes(
                "resume",
            ),
            "Tags should be normalized to lowercase",
        );

        const updateResponse = await fetch(
            `${baseUrl}/files/${targetFile.id}`,
            {
                method: "PATCH",
                headers: authHeaders,
                body: JSON.stringify({
                    tags: [
                        "Important",
                        "Job",
                        "important",
                    ],
                    description:
                        "Updated resume description",
                }),
            },
        );

        assert(
            updateResponse.status === 200,
            "Metadata update should return 200",
        );

        const updateBody = await readJson<{
            file: PublicFileResponse;
        }>(updateResponse);

        assert(
            updateBody.data.file.description ===
            "Updated resume description",
            "Description was not updated",
        );

        assert(
            updateBody.data.file.tags.length === 2,
            "Updated tags should be deduplicated",
        );

        assert(
            updateBody.data.file.tags.includes(
                "important",
            ),
            "Updated tags should be lowercase",
        );

        const emptyUpdateResponse = await fetch(
            `${baseUrl}/files/${targetFile.id}`,
            {
                method: "PATCH",
                headers: authHeaders,
                body: JSON.stringify({}),
            },
        );

        assert(
            emptyUpdateResponse.status === 422,
            "Empty metadata update should return 422",
        );

        const invalidIdResponse = await fetch(
            `${baseUrl}/files/not-a-valid-id`,
            {
                headers: authHeaders,
            },
        );

        assert(
            invalidIdResponse.status === 422,
            "Invalid file ID should return 422",
        );

        const missingId =
            new mongoose.Types.ObjectId();

        const missingResponse = await fetch(
            `${baseUrl}/files/${missingId}`,
            {
                headers: authHeaders,
            },
        );

        assert(
            missingResponse.status === 404,
            "Missing file should return 404",
        );

        const crossUserReadResponse = await fetch(
            `${baseUrl}/files/${otherFile.id}`,
            {
                headers: authHeaders,
            },
        );

        assert(
            crossUserReadResponse.status === 404,
            "Cross-user file read should return 404",
        );

        const crossUserUpdateResponse =
            await fetch(
                `${baseUrl}/files/${otherFile.id}`,
                {
                    method: "PATCH",
                    headers: authHeaders,
                    body: JSON.stringify({
                        description:
                            "Unauthorized update",
                    }),
                },
            );

        assert(
            crossUserUpdateResponse.status === 404,
            "Cross-user update should return 404",
        );

        const otherUserListResponse = await fetch(
            `${baseUrl}/files`,
            {
                headers: {
                    Authorization:
                        `Bearer ${otherToken}`,
                },
            },
        );

        const otherUserListBody =
            await readJson<FileListResponse>(
                otherUserListResponse,
            );

        assert(
            otherUserListBody.data.files.length ===
            1,
            "Other user should see only their file",
        );

        console.log(
            "Files smoke test passed",
        );
    } finally {
        if (server) {
            await new Promise<void>(
                (resolve, reject) => {
                    server?.close((error) => {
                        if (error) {
                            reject(error);
                            return;
                        }

                        resolve();
                    });
                },
            );
        }

        await StoredFile.deleteMany({
            s3Key: {
                $regex: runId,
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

main().catch((error: unknown) => {
    console.error("Files smoke test failed");
    console.error(error);
    process.exitCode = 1;
});
