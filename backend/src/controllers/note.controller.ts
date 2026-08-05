import type {
    Request,
    Response,
} from "express";

import {
    createNote,
    deleteNote,
    getNoteById,
    listNotes,
    updateNote,
} from "../services/note.service.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/sendResponse.js";
import type {
    CreateNoteInput,
    ListNotesQuery,
    NoteIdParams,
    UpdateNoteInput,
} from "../validators/note.validator.js";

function getCurrentUserId(
    request: Request,
): string {
    if (!request.user) {
        throw new ApiError(
            401,
            "Authentication is required",
        );
    }

    return request.user.id;
}

function getNoteId(
    request: Request,
): string {
    const params =
        request.validated?.params as
        | NoteIdParams
        | undefined;

    if (!params) {
        throw new ApiError(
            400,
            "Validated note ID is missing",
        );
    }

    return params.id;
}

export const createNoteController = asyncHandler(
    async (
        request: Request,
        response: Response,
    ) => {
        const userId = getCurrentUserId(request);

        const input =
            request.validated?.body as
            | CreateNoteInput
            | undefined;

        if (!input) {
            throw new ApiError(
                400,
                "Validated note data is missing",
            );
        }

        const note = await createNote(
            userId,
            input,
        );

        sendSuccess(response, {
            statusCode: 201,
            message: "Note created successfully",
            data: {
                note,
            },
        });
    },
);

export const listNotesController = asyncHandler(
    async (
        request: Request,
        response: Response,
    ) => {
        const userId = getCurrentUserId(request);

        const query =
            request.validated?.query as
            | ListNotesQuery
            | undefined;

        if (!query) {
            throw new ApiError(
                400,
                "Validated note query is missing",
            );
        }

        const result = await listNotes(
            userId,
            query,
        );

        sendSuccess(response, {
            message: "Notes retrieved successfully",
            data: result,
        });
    },
);

export const getNoteController = asyncHandler(
    async (
        request: Request,
        response: Response,
    ) => {
        const note = await getNoteById(
            getCurrentUserId(request),
            getNoteId(request),
        );

        sendSuccess(response, {
            message: "Note retrieved successfully",
            data: {
                note,
            },
        });
    },
);

export const updateNoteController = asyncHandler(
    async (
        request: Request,
        response: Response,
    ) => {
        const input =
            request.validated?.body as
            | UpdateNoteInput
            | undefined;

        if (!input) {
            throw new ApiError(
                400,
                "Validated note data is missing",
            );
        }

        const note = await updateNote(
            getCurrentUserId(request),
            getNoteId(request),
            input,
        );

        sendSuccess(response, {
            message: "Note updated successfully",
            data: {
                note,
            },
        });
    },
);

export const deleteNoteController = asyncHandler(
    async (
        request: Request,
        response: Response,
    ) => {
        await deleteNote(
            getCurrentUserId(request),
            getNoteId(request),
        );

        sendSuccess(response, {
            message: "Note deleted successfully",
            data: null,
        });
    },
);