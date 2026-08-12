import { Router } from "express";

import {
    deleteFileController,
    getFileController,
    getFileDownloadController,
    listFilesController,
    updateFileMetadataController,
    uploadFileController,
} from "../controllers/file.controller.js";
import {
    requireAuth,
} from "../middleware/auth.middleware.js";
import {
    uploadSingleFile,
} from "../middleware/upload.middleware.js";
import {
    validate,
} from "../middleware/validate.middleware.js";
import {
    fileIdSchema,
    listFilesSchema,
    updateFileMetadataSchema,
    uploadFileSchema,
} from "../validators/file.validator.js";

const fileRouter = Router();

fileRouter.use(requireAuth);

fileRouter.post(
    "/",
    uploadSingleFile,
    validate(uploadFileSchema),
    uploadFileController,
);

fileRouter.get(
    "/",
    validate(listFilesSchema),
    listFilesController,
);

fileRouter.get(
    "/:fileId/download",
    validate(fileIdSchema),
    getFileDownloadController,
);

fileRouter.get(
    "/:fileId",
    validate(fileIdSchema),
    getFileController,
);

fileRouter.patch(
    "/:fileId",
    validate(
        updateFileMetadataSchema,
    ),
    updateFileMetadataController,
);

fileRouter.delete(
    "/:fileId",
    validate(fileIdSchema),
    deleteFileController,
);

export default fileRouter;