import type {
    Request,
    Response,
} from "express";

import {
    getFileById,
    listFiles,
    updateFileMetadata,
} from "../services/file.service.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/sendResponse.js";
import type {
    FileIdParams,
    ListFilesQuery,
    UpdateFileMetadataInput,
} from "../validators/file.validator.js";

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

function getFileId(
    request: Request,
): string {
    const params =
        request.validated?.params as
        | FileIdParams
        | undefined;

    if (!params) {
        throw new ApiError(
            400,
            "Validated file ID is missing",
        );
    }

    return params.fileId;
}

export const listFilesController = asyncHandler(
    async (
        request: Request,
        response: Response,
    ) => {
        const userId = getCurrentUserId(request);

        const query =
            request.validated?.query as
            | ListFilesQuery
            | undefined;

        if (!query) {
            throw new ApiError(
                400,
                "Validated file query is missing",
            );
        }

        const result = await listFiles(
            userId,
            query,
        );

        sendSuccess(response, {
            message: "Files retrieved successfully",
            data: result,
        });
    },
);

export const getFileController = asyncHandler(
    async (
        request: Request,
        response: Response,
    ) => {
        const file = await getFileById(
            getCurrentUserId(request),
            getFileId(request),
        );

        sendSuccess(response, {
            message: "File retrieved successfully",
            data: {
                file,
            },
        });
    },
);

export const updateFileMetadataController =
    asyncHandler(
        async (
            request: Request,
            response: Response,
        ) => {
            const input =
                request.validated?.body as
                | UpdateFileMetadataInput
                | undefined;

            if (!input) {
                throw new ApiError(
                    400,
                    "Validated file metadata is missing",
                );
            }

            const file = await updateFileMetadata(
                getCurrentUserId(request),
                getFileId(request),
                input,
            );

            sendSuccess(response, {
                message:
                    "File metadata updated successfully",
                data: {
                    file,
                },
            });
        },
    );