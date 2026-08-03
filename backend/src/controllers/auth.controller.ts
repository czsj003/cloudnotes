import type { Request, Response } from "express";

import { User } from "../models/User.js";
import {
    loginUser,
    registerUser,
} from "../services/auth.service.js";
import { toPublicUser } from "../types/auth.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/sendResponse.js";
import type {
    LoginInput,
    RegisterInput,
} from "../validators/auth.validator.js";

export const register = asyncHandler(
    async (request: Request, response: Response) => {
        const result = await registerUser(
            request.body as RegisterInput,
        );

        sendSuccess(response, {
            statusCode: 201,
            message: "Account created successfully",
            data: result,
        });
    },
);

export const login = asyncHandler(
    async (request: Request, response: Response) => {
        const result = await loginUser(
            request.body as LoginInput,
        );

        sendSuccess(response, {
            message: "Login successful",
            data: result,
        });
    },
);

export const getCurrentUser = asyncHandler(
    async (request: Request, response: Response) => {
        if (!request.user) {
            throw new ApiError(
                401,
                "Authentication is required",
            );
        }

        const user = await User.findById(request.user.id);

        if (!user) {
            throw new ApiError(404, "User not found");
        }

        sendSuccess(response, {
            message: "Current user retrieved successfully",
            data: {
                user: toPublicUser(user),
            },
        });
    },
);