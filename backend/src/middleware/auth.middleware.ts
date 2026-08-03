import type {
    NextFunction,
    Request,
    Response,
} from "express";

import { User } from "../models/User.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { verifyAccessToken } from "../services/token.service.js";

export const requireAuth = asyncHandler(
    async (
        request: Request,
        _response: Response,
        next: NextFunction,
    ) => {
        const authorizationHeader =
            request.headers.authorization;

        if (
            !authorizationHeader ||
            !authorizationHeader.startsWith("Bearer ")
        ) {
            throw new ApiError(
                401,
                "Authentication is required",
            );
        }

        const token = authorizationHeader
            .slice("Bearer ".length)
            .trim();

        if (!token) {
            throw new ApiError(
                401,
                "Authentication is required",
            );
        }

        const payload = verifyAccessToken(token);

        const user = await User.findById(payload.sub).select(
            "name email",
        );

        if (!user) {
            throw new ApiError(
                401,
                "The user for this token no longer exists",
            );
        }

        request.user = {
            id: user.id,
            name: user.name,
            email: user.email,
        };

        next();
    },
);