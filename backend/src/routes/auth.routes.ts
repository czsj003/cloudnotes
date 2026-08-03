import { Router } from "express";

import {
    getCurrentUser,
    login,
    register,
} from "../controllers/auth.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import {
    loginSchema,
    registerSchema,
} from "../validators/auth.validator.js";

const authRouter = Router();

authRouter.post(
    "/register",
    validate(registerSchema),
    register,
);

authRouter.post(
    "/login",
    validate(loginSchema),
    login,
);

authRouter.get(
    "/me",
    requireAuth,
    getCurrentUser,
);

export default authRouter;