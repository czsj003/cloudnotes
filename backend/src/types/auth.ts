import type { IUser } from "../models/User.js";

export interface PublicUser {
    id: string;
    name: string;
    email: string;
    storageLimitBytes: number;
    createdAt: Date;
    updatedAt: Date;
}

export interface AuthResult {
    user: PublicUser;
    token: string;
}

export function toPublicUser(
    user: {
        _id: unknown;
        name: IUser["name"];
        email: IUser["email"];
        storageLimitBytes: IUser["storageLimitBytes"];
        createdAt: IUser["createdAt"];
        updatedAt: IUser["updatedAt"];
    },
): PublicUser {
    return {
        id: String(user._id),
        name: user.name,
        email: user.email,
        storageLimitBytes: user.storageLimitBytes,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
    };
}