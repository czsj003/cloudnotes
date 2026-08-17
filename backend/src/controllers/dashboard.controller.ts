import type {
    Request,
    Response,
} from "express";

import {
    getDashboardData,
} from "../services/dashboard.service.js";
import {
    ApiError,
} from "../utils/ApiError.js";
import {
    asyncHandler,
} from "../utils/asyncHandler.js";
import {
    sendSuccess,
} from "../utils/sendResponse.js";

export const getDashboardController =
    asyncHandler(
        async (
            request: Request,
            response: Response,
        ) => {
            if (!request.user) {
                throw new ApiError(
                    401,
                    "Authentication is required",
                );
            }

            const dashboard =
                await getDashboardData(
                    request.user.id,
                );

            sendSuccess(response, {
                message:
                    "Dashboard retrieved successfully",
                data: dashboard,
            });
        },
    );