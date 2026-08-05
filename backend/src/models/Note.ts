import {
    model,
    Schema,
    Types,
    type HydratedDocument,
} from "mongoose";

import { normalizeTags } from "../utils/normalizeTags.js";

export interface INote {
    userId: Types.ObjectId;
    title: string;
    content: string;
    tags: string[];
    createdAt: Date;
    updatedAt: Date;
}

const noteSchema = new Schema<INote>(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },

        title: {
            type: String,
            required: [true, "Note title is required"],
            trim: true,
            minlength: [
                1,
                "Note title cannot be empty",
            ],
            maxlength: [
                200,
                "Note title cannot exceed 200 characters",
            ],
        },

        content: {
            type: String,
            default: "",
            maxlength: [
                50_000,
                "Note content cannot exceed 50000 characters",
            ],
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
                    "Notes can contain up to 10 tags of 30 characters each",
            },
        },
    },
    {
        timestamps: true,
        versionKey: false,
    },
);

noteSchema.index({
    userId: 1,
    updatedAt: -1,
});

noteSchema.index({
    userId: 1,
    createdAt: -1,
});

noteSchema.index({
    userId: 1,
    tags: 1,
});

export type NoteDocument = HydratedDocument<INote>;

export const Note = model<INote>(
    "Note",
    noteSchema,
);
