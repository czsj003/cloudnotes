import {
    model,
    Schema,
    Types,
    type HydratedDocument,
} from "mongoose";

import { normalizeTags } from "../utils/normalizeTags.js";

export interface IStoredFile {
    userId: Types.ObjectId;
    originalName: string;
    storedName: string;
    mimeType: string;
    extension: string;
    sizeBytes: number;
    s3Key: string;
    tags: string[];
    description: string;
    createdAt: Date;
    updatedAt: Date;
}

const storedFileSchema = new Schema<IStoredFile>(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },

        originalName: {
            type: String,
            required: [true, "Original file name is required"],
            trim: true,
            minlength: 1,
            maxlength: 255,
        },

        storedName: {
            type: String,
            required: [true, "Stored file name is required"],
            trim: true,
            minlength: 1,
            maxlength: 255,
        },

        mimeType: {
            type: String,
            required: [true, "MIME type is required"],
            trim: true,
            maxlength: 150,
        },

        extension: {
            type: String,
            trim: true,
            lowercase: true,
            maxlength: 20,
            default: "",
        },

        sizeBytes: {
            type: Number,
            required: [true, "File size is required"],
            min: [1, "File size must be greater than zero"],
        },

        s3Key: {
            type: String,
            required: [true, "S3 key is required"],
            trim: true,
            unique: true,
        },

        tags: {
            type: [String],
            default: [],
            set: normalizeTags,
            validate: {
                validator: (tags: string[]) =>
                    tags.length <= 10 &&
                    tags.every(
                        (tag) =>
                            tag.length > 0 &&
                            tag.length <= 30,
                    ),
                message:
                    "Files can contain up to 10 tags of 30 characters each",
            },
        },

        description: {
            type: String,
            trim: true,
            maxlength: [
                1000,
                "Description cannot exceed 1000 characters",
            ],
            default: "",
        },
    },
    {
        timestamps: true,
        versionKey: false,
    },
);

storedFileSchema.index({
    userId: 1,
    createdAt: -1,
});

storedFileSchema.index({
    userId: 1,
    originalName: 1,
});

storedFileSchema.index({
    userId: 1,
    tags: 1,
});

export type StoredFileDocument =
    HydratedDocument<IStoredFile>;

export const StoredFile = model<IStoredFile>(
    "StoredFile",
    storedFileSchema,
);