import jwt, {
    type JwtPayload,
} from "jsonwebtoken";

import { env } from "../config/env.js";
import { ApiError } from "../utils/ApiError.js";

const TOKEN_ISSUER = "cloud-notes-api";
const TOKEN_AUDIENCE = "cloud-notes-client";

interface AccessTokenPayload extends JwtPayload {
    sub: string;
}

export function createAccessToken(userId: string): string {
    return jwt.sign(
        {},
        env.JWT_SECRET,
        {
            subject: userId,
            expiresIn: env.JWT_EXPIRES_IN_SECONDS,
            issuer: TOKEN_ISSUER,
            audience: TOKEN_AUDIENCE,
        },
    );
}

export function verifyAccessToken(
    token: string,
): AccessTokenPayload {
    try {
        const payload = jwt.verify(
            token,
            env.JWT_SECRET,
            {
                issuer: TOKEN_ISSUER,
                audience: TOKEN_AUDIENCE,
            },
        );

        if (
            typeof payload === "string" ||
            typeof payload.sub !== "string"
        ) {
            throw new ApiError(401, "Invalid access token");
        }

        return payload as AccessTokenPayload;
    } catch (error) {
        if (error instanceof ApiError) {
            throw error;
        }

        if (error instanceof jwt.TokenExpiredError) {
            throw new ApiError(401, "Access token has expired");
        }

        throw new ApiError(401, "Invalid access token");
    }
}