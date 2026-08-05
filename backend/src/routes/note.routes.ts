import { Router } from "express";

import {
    createNoteController,
    deleteNoteController,
    getNoteController,
    listNotesController,
    updateNoteController,
} from "../controllers/note.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import {
    createNoteSchema,
    listNotesSchema,
    noteIdSchema,
    updateNoteSchema,
} from "../validators/note.validator.js";

const noteRouter = Router();

noteRouter.use(requireAuth);

noteRouter.get(
    "/",
    validate(listNotesSchema),
    listNotesController,
);

noteRouter.post(
    "/",
    validate(createNoteSchema),
    createNoteController,
);

noteRouter.get(
    "/:id",
    validate(noteIdSchema),
    getNoteController,
);

noteRouter.patch(
    "/:id",
    validate(updateNoteSchema),
    updateNoteController,
);

noteRouter.delete(
    "/:id",
    validate(noteIdSchema),
    deleteNoteController,
);

export default noteRouter;