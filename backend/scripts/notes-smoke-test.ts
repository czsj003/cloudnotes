import assert from "node:assert/strict";
import { once } from "node:events";
import type { AddressInfo } from "node:net";

import app from "../src/app.js";
import {
    connectToDatabase,
    disconnectFromDatabase,
} from "../src/config/database.js";
import { Note } from "../src/models/Note.js";
import { User } from "../src/models/User.js";

interface ApiResponse<T> {
    success: boolean;
    message: string;
    data: T;
}

interface UserDto {
    id: string;
    email: string;
}

interface AuthData {
    user: UserDto;
    token: string;
}

interface NoteDto {
    id: string;
    title: string;
    content: string;
    tags: string[];
    createdAt: string;
    updatedAt: string;
}

interface NoteData {
    note: NoteDto;
}

interface PaginationData {
    notes: NoteDto[];
    pagination: {
        page: number;
        limit: number;
        totalItems: number;
        totalPages: number;
        hasNextPage: boolean;
        hasPreviousPage: boolean;
    };
}

async function request<T>(
    baseUrl: string,
    path: string,
    options: RequestInit = {},
): Promise<{ status: number; body: ApiResponse<T> }> {
    const response = await fetch(`${baseUrl}${path}`, options);
    const body = (await response.json()) as ApiResponse<T>;

    return {
        status: response.status,
        body,
    };
}

function jsonRequest(
    method: string,
    token: string,
    body: unknown,
): RequestInit {
    return {
        method,
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
    };
}

const testId = Date.now();
const userAEmail = `codex-notes-a-${testId}@example.com`;
const userBEmail = `codex-notes-b-${testId}@example.com`;
const password = "CloudNotes123";
const createdUserIds: string[] = [];
let server: ReturnType<typeof app.listen> | undefined;
let databaseConnected = false;

try {
    await connectToDatabase();
    databaseConnected = true;

    server = app.listen(0);
    await once(server, "listening");

    const address = server.address() as AddressInfo;
    const baseUrl = `http://127.0.0.1:${address.port}/api`;

    const registerUser = async (
        name: string,
        email: string,
    ): Promise<AuthData> => {
        const response = await request<AuthData>(
            baseUrl,
            "/auth/register",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    name,
                    email,
                    password,
                    confirmPassword: password,
                }),
            },
        );

        assert.equal(response.status, 201);
        createdUserIds.push(response.body.data.user.id);
        return response.body.data;
    };

    const userA = await registerUser("Notes User A", userAEmail);
    const userB = await registerUser("Notes User B", userBEmail);

    const noToken = await request<PaginationData>(
        baseUrl,
        "/notes",
    );
    assert.equal(noToken.status, 401);

    const invalidCreate = await request<NoteData>(
        baseUrl,
        "/notes",
        jsonRequest("POST", userA.token, {
            title: "",
        }),
    );
    assert.equal(invalidCreate.status, 422);

    const create = async (
        title: string,
        content: string,
        tags: string[],
    ): Promise<NoteDto> => {
        const response = await request<NoteData>(
            baseUrl,
            "/notes",
            jsonRequest("POST", userA.token, {
                title,
                content,
                tags,
            }),
        );

        assert.equal(response.status, 201);
        return response.body.data.note;
    };

    const alphaNote = await create(
        "Alpha React Notes",
        "Review hooks and rendering behavior.",
        [" React ", "INTERVIEW", "react"],
    );
    assert.deepEqual(alphaNote.tags, ["react", "interview"]);

    await create(
        "Beta Invoice",
        "Quarterly invoice checklist.",
        ["Finance"],
    );

    await create(
        "Gamma Project Plan",
        "Cloud Notes delivery plan.",
        ["Project", "Planning"],
    );

    const userAList = await request<PaginationData>(
        baseUrl,
        "/notes?sort=title_asc&limit=10",
        {
            headers: {
                Authorization: `Bearer ${userA.token}`,
            },
        },
    );
    assert.equal(userAList.status, 200);
    assert.equal(userAList.body.data.pagination.totalItems, 3);
    assert.deepEqual(
        userAList.body.data.notes.map((note) => note.title),
        [
            "Alpha React Notes",
            "Beta Invoice",
            "Gamma Project Plan",
        ],
    );

    const userBList = await request<PaginationData>(
        baseUrl,
        "/notes",
        {
            headers: {
                Authorization: `Bearer ${userB.token}`,
            },
        },
    );
    assert.equal(userBList.status, 200);
    assert.equal(userBList.body.data.pagination.totalItems, 0);

    const search = await request<PaginationData>(
        baseUrl,
        "/notes?search=hooks",
        {
            headers: {
                Authorization: `Bearer ${userA.token}`,
            },
        },
    );
    assert.equal(search.status, 200);
    assert.equal(search.body.data.pagination.totalItems, 1);
    assert.equal(search.body.data.notes[0]?.id, alphaNote.id);

    const escapedSearch = await request<PaginationData>(
        baseUrl,
        "/notes?search=.*",
        {
            headers: {
                Authorization: `Bearer ${userA.token}`,
            },
        },
    );
    assert.equal(escapedSearch.status, 200);
    assert.equal(escapedSearch.body.data.pagination.totalItems, 0);

    const tagFilter = await request<PaginationData>(
        baseUrl,
        "/notes?tag=INTERVIEW",
        {
            headers: {
                Authorization: `Bearer ${userA.token}`,
            },
        },
    );
    assert.equal(tagFilter.status, 200);
    assert.equal(tagFilter.body.data.pagination.totalItems, 1);
    assert.equal(tagFilter.body.data.notes[0]?.id, alphaNote.id);

    const firstPage = await request<PaginationData>(
        baseUrl,
        "/notes?sort=title_asc&page=1&limit=1",
        {
            headers: {
                Authorization: `Bearer ${userA.token}`,
            },
        },
    );
    assert.equal(firstPage.status, 200);
    assert.equal(firstPage.body.data.pagination.totalPages, 3);
    assert.equal(firstPage.body.data.pagination.hasNextPage, true);
    assert.equal(firstPage.body.data.pagination.hasPreviousPage, false);

    const secondPage = await request<PaginationData>(
        baseUrl,
        "/notes?sort=title_asc&page=2&limit=1",
        {
            headers: {
                Authorization: `Bearer ${userA.token}`,
            },
        },
    );
    assert.equal(secondPage.status, 200);
    assert.equal(secondPage.body.data.pagination.hasPreviousPage, true);

    const invalidPage = await request<PaginationData>(
        baseUrl,
        "/notes?page=0",
        {
            headers: {
                Authorization: `Bearer ${userA.token}`,
            },
        },
    );
    assert.equal(invalidPage.status, 422);

    const detail = await request<NoteData>(
        baseUrl,
        `/notes/${alphaNote.id}`,
        {
            headers: {
                Authorization: `Bearer ${userA.token}`,
            },
        },
    );
    assert.equal(detail.status, 200);

    const invalidId = await request<NoteData>(
        baseUrl,
        "/notes/not-a-note-id",
        {
            headers: {
                Authorization: `Bearer ${userA.token}`,
            },
        },
    );
    assert.equal(invalidId.status, 422);

    for (const method of ["GET", "PATCH", "DELETE"]) {
        const options =
            method === "PATCH"
                ? jsonRequest(method, userB.token, {
                    title: "Unauthorized update",
                })
                : {
                    method,
                    headers: {
                        Authorization: `Bearer ${userB.token}`,
                    },
                };

        const unauthorized = await request<NoteData>(
            baseUrl,
            `/notes/${alphaNote.id}`,
            options,
        );
        assert.equal(unauthorized.status, 404);
    }

    const titleOnlyUpdate = await request<NoteData>(
        baseUrl,
        `/notes/${alphaNote.id}`,
        jsonRequest("PATCH", userA.token, {
            title: "Alpha Updated Notes",
        }),
    );
    assert.equal(titleOnlyUpdate.status, 200);
    assert.equal(
        titleOnlyUpdate.body.data.note.content,
        alphaNote.content,
    );
    assert.deepEqual(
        titleOnlyUpdate.body.data.note.tags,
        alphaNote.tags,
    );

    const emptyUpdate = await request<NoteData>(
        baseUrl,
        `/notes/${alphaNote.id}`,
        jsonRequest("PATCH", userA.token, {}),
    );
    assert.equal(emptyUpdate.status, 422);

    const tagUpdate = await request<NoteData>(
        baseUrl,
        `/notes/${alphaNote.id}`,
        jsonRequest("PATCH", userA.token, {
            tags: [" FRONTEND ", "frontend", "React"],
        }),
    );
    assert.equal(tagUpdate.status, 200);
    assert.deepEqual(
        tagUpdate.body.data.note.tags,
        ["frontend", "react"],
    );

    const deletion = await request<null>(
        baseUrl,
        `/notes/${alphaNote.id}`,
        {
            method: "DELETE",
            headers: {
                Authorization: `Bearer ${userA.token}`,
            },
        },
    );
    assert.equal(deletion.status, 200);
    assert.equal(deletion.body.data, null);

    const deletedDetail = await request<NoteData>(
        baseUrl,
        `/notes/${alphaNote.id}`,
        {
            headers: {
                Authorization: `Bearer ${userA.token}`,
            },
        },
    );
    assert.equal(deletedDetail.status, 404);

    console.log("Notes smoke test passed");
} finally {
    if (databaseConnected) {
        if (createdUserIds.length > 0) {
            await Note.deleteMany({
                userId: {
                    $in: createdUserIds,
                },
            });
        }

        await User.deleteMany({
            email: {
                $in: [userAEmail, userBEmail],
            },
        });
    }

    if (server) {
        await new Promise<void>((resolve, reject) => {
            server?.close((error) => {
                if (error) {
                    reject(error);
                    return;
                }

                resolve();
            });
        });
    }

    if (databaseConnected) {
        await disconnectFromDatabase();
    }
}
