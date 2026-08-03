import {
    model,
    Schema,
    type HydratedDocument,
} from "mongoose";

export interface IUser {
    name: string;
    email: string;
    passwordHash: string;
    storageLimitBytes: number;
    createdAt: Date;
    updatedAt: Date;
}

const userSchema = new Schema<IUser>(
    {
        name: {
            type: String,
            required: [true, "Name is required"],
            trim: true,
            minlength: [2, "Name must contain at least 2 characters"],
            maxlength: [80, "Name cannot exceed 80 characters"],
        },
        email: {
            type: String,
            required: [true, "Email is required"],
            trim: true,
            lowercase: true,
            unique: true,
            index: true,
        },
        passwordHash: {
            type: String,
            required: true,
            select: false,
        },
        storageLimitBytes: {
            type: Number,
            required: true,
            default: 500 * 1024 * 1024,
            min: 0,
        },
    },
    {
        timestamps: true,
        versionKey: false,
    },
);

export type UserDocument = HydratedDocument<IUser>;

export const User = model<IUser>("User", userSchema);