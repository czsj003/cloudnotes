import { Router } from "express";

import {
    getFileController,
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

export default fileRouter;