import { Router } from "express";

import {
    getFileController,
    listFilesController,
    updateFileMetadataController,
} from "../controllers/file.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import {
    fileIdSchema,
    listFilesSchema,
    updateFileMetadataSchema,
} from "../validators/file.validator.js";

const fileRouter = Router();

fileRouter.use(requireAuth);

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
    validate(updateFileMetadataSchema),
    updateFileMetadataController,
);

export default fileRouter;