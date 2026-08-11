import multer from "multer";

import {
    ALLOWED_FILE_MIME_TYPES,
} from "../constants/fileUpload.js";
import { env } from "../config/env.js";
import { ApiError } from "../utils/ApiError.js";

const storage = multer.memoryStorage();

export const uploadSingleFile = multer({
    storage,

    limits: {
        fileSize:
            env.MAX_FILE_SIZE_BYTES,

        files: 1,
        fields: 2,
        parts: 4,

        fieldNameSize: 100,
        fieldSize: 10_000,
    },

    fileFilter: (
        _request,
        file,
        callback,
    ) => {
        if (
            !ALLOWED_FILE_MIME_TYPES.has(
                file.mimetype,
            )
        ) {
            callback(
                new ApiError(
                    415,
                    "Unsupported file type",
                ),
            );

            return;
        }

        callback(null, true);
    },
}).single("file");
