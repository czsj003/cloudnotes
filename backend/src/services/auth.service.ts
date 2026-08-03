import bcrypt from "bcryptjs";

import { User } from "../models/User.js";
import {
    type AuthResult,
    toPublicUser,
} from "../types/auth.js";
import { ApiError } from "../utils/ApiError.js";
import type {
    LoginInput,
    RegisterInput,
} from "../validators/auth.validator.js";
import { createAccessToken } from "./token.service.js";

const PASSWORD_SALT_ROUNDS = 12;

export async function registerUser(
    input: RegisterInput,
): Promise<AuthResult> {
    const email = input.email.trim().toLowerCase();

    const existingUser = await User.exists({ email });

    if (existingUser) {
        throw new ApiError(
            409,
            "An account with this email already exists",
        );
    }

    const passwordHash = await bcrypt.hash(
        input.password,
        PASSWORD_SALT_ROUNDS,
    );

    const user = await User.create({
        name: input.name,
        email,
        passwordHash,
    });

    return {
        user: toPublicUser(user),
        token: createAccessToken(user.id),
    };
}

export async function loginUser(
    input: LoginInput,
): Promise<AuthResult> {
    const email = input.email.trim().toLowerCase();

    const user = await User.findOne({ email }).select(
        "+passwordHash",
    );

    if (!user) {
        throw new ApiError(401, "Invalid email or password");
    }

    const passwordMatches = await bcrypt.compare(
        input.password,
        user.passwordHash,
    );

    if (!passwordMatches) {
        throw new ApiError(401, "Invalid email or password");
    }

    return {
        user: toPublicUser(user),
        token: createAccessToken(user.id),
    };
}