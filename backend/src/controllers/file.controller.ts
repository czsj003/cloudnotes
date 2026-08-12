import type {
    Request,
    Response,
} from "express";

import {
    getFileById,
    listFiles,
    updateFileMetadata,
} from "../services/file.service.js";
import {
    createUserFileDownload,
    deleteUserFile,
} from "../services/fileLifecycle.service.js";
import {
    uploadUserFile,
} from "../services/fileUpload.service.js";
import { ApiError } from "../utils/ApiError.js";
import {
    asyncHandler,
} from "../utils/asyncHandler.js";
import {
    sendSuccess,
} from "../utils/sendResponse.js";
import type {
    FileIdParams,
    ListFilesQuery,
    UpdateFileMetadataInput,
    UploadFileInput,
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

export const uploadFileController =
    asyncHandler(
        async (
            request: Request,
            response: Response,
        ) => {
            if (!request.file) {
                throw new ApiError(
                    422,
                    "A file is required",
                );
            }

            const input =
                request.validated?.body as
                | UploadFileInput
                | undefined;

            if (!input) {
                throw new ApiError(
                    400,
                    "Validated upload data is missing",
                );
            }

            const file =
                await uploadUserFile(
                    getCurrentUserId(
                        request,
                    ),
                    request.file,
                    input,
                );

            sendSuccess(response, {
                statusCode: 201,
                message:
                    "File uploaded successfully",
                data: {
                    file,
                },
            });
        },
    );

export const listFilesController =
    asyncHandler(
        async (
            request: Request,
            response: Response,
        ) => {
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

            const result =
                await listFiles(
                    getCurrentUserId(
                        request,
                    ),
                    query,
                );

            sendSuccess(response, {
                message:
                    "Files retrieved successfully",
                data: result,
            });
        },
    );

export const getFileController =
    asyncHandler(
        async (
            request: Request,
            response: Response,
        ) => {
            const file =
                await getFileById(
                    getCurrentUserId(
                        request,
                    ),
                    getFileId(
                        request,
                    ),
                );

            sendSuccess(response, {
                message:
                    "File retrieved successfully",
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

            const file =
                await updateFileMetadata(
                    getCurrentUserId(
                        request,
                    ),
                    getFileId(
                        request,
                    ),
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

export const getFileDownloadController =
    asyncHandler(
        async (
            request: Request,
            response: Response,
        ) => {
            const download =
                await createUserFileDownload(
                    getCurrentUserId(
                        request,
                    ),
                    getFileId(
                        request,
                    ),
                );

            sendSuccess(response, {
                message:
                    "Download URL created successfully",
                data: {
                    download,
                },
            });
        },
    );

export const deleteFileController =
    asyncHandler(
        async (
            request: Request,
            response: Response,
        ) => {
            await deleteUserFile(
                getCurrentUserId(
                    request,
                ),
                getFileId(
                    request,
                ),
            );

            sendSuccess(response, {
                message:
                    "File deleted successfully",
                data: null,
            });
        },
    );