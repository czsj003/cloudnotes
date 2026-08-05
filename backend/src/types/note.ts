import type { INote } from "../models/Note.js";

export interface PublicNote {
    id: string;
    title: string;
    content: string;
    tags: string[];
    createdAt: Date;
    updatedAt: Date;
}

export function toPublicNote(
    note: {
        _id: unknown;
        title: INote["title"];
        content: INote["content"];
        tags: INote["tags"];
        createdAt: INote["createdAt"];
        updatedAt: INote["updatedAt"];
    },
): PublicNote {
    return {
        id: String(note._id),
        title: note.title,
        content: note.content,
        tags: note.tags,
        createdAt: note.createdAt,
        updatedAt: note.updatedAt,
    };
}