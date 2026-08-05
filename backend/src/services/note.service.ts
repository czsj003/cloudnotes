import type {
    QueryFilter,
    SortOrder,
} from "mongoose";

import {
    Note,
    type INote,
} from "../models/Note.js";
import type { Pagination } from "../types/pagination.js";
import {
    toPublicNote,
    type PublicNote,
} from "../types/note.js";
import { ApiError } from "../utils/ApiError.js";
import { escapeRegex } from "../utils/escapeRegex.js";
import type {
    CreateNoteInput,
    ListNotesQuery,
    UpdateNoteInput,
} from "../validators/note.validator.js";

interface NoteListResult {
    notes: PublicNote[];
    pagination: Pagination;
}

const sortOptions: Record<
    ListNotesQuery["sort"],
    Record<string, SortOrder>
> = {
    updated_desc: {
        updatedAt: -1,
        _id: -1,
    },

    updated_asc: {
        updatedAt: 1,
        _id: 1,
    },

    created_desc: {
        createdAt: -1,
        _id: -1,
    },

    created_asc: {
        createdAt: 1,
        _id: 1,
    },

    title_asc: {
        title: 1,
        _id: 1,
    },

    title_desc: {
        title: -1,
        _id: -1,
    },
};

export async function createNote(
    userId: string,
    input: CreateNoteInput,
): Promise<PublicNote> {
    const note = await Note.create({
        userId,
        title: input.title,
        content: input.content,
        tags: input.tags,
    });

    return toPublicNote(note);
}

export async function listNotes(
    userId: string,
    query: ListNotesQuery,
): Promise<NoteListResult> {
    const filter: QueryFilter<INote> = {
        userId,
    };

    if (query.tag) {
        filter.tags = query.tag;
    }

    if (query.search) {
        const searchExpression = new RegExp(
            escapeRegex(query.search),
            "i",
        );

        filter.$or = [
            {
                title: searchExpression,
            },
            {
                content: searchExpression,
            },
            {
                tags: searchExpression,
            },
        ];
    }

    const skip = (query.page - 1) * query.limit;

    const [notes, totalItems] = await Promise.all([
        Note.find(filter)
            .sort(sortOptions[query.sort])
            .skip(skip)
            .limit(query.limit)
            .lean(),

        Note.countDocuments(filter),
    ]);

    const totalPages =
        totalItems === 0
            ? 0
            : Math.ceil(totalItems / query.limit);

    return {
        notes: notes.map(toPublicNote),

        pagination: {
            page: query.page,
            limit: query.limit,
            totalItems,
            totalPages,
            hasNextPage: query.page < totalPages,
            hasPreviousPage: query.page > 1,
        },
    };
}

export async function getNoteById(
    userId: string,
    noteId: string,
): Promise<PublicNote> {
    const note = await Note.findOne({
        _id: noteId,
        userId,
    }).lean();

    if (!note) {
        throw new ApiError(404, "Note not found");
    }

    return toPublicNote(note);
}

export async function updateNote(
    userId: string,
    noteId: string,
    input: UpdateNoteInput,
): Promise<PublicNote> {
    const note = await Note.findOneAndUpdate(
        {
            _id: noteId,
            userId,
        },
        {
            $set: input,
        },
        {
            returnDocument: "after",
            runValidators: true,
        },
    ).lean();

    if (!note) {
        throw new ApiError(404, "Note not found");
    }

    return toPublicNote(note);
}

export async function deleteNote(
    userId: string,
    noteId: string,
): Promise<void> {
    const note = await Note.findOneAndDelete({
        _id: noteId,
        userId,
    });

    if (!note) {
        throw new ApiError(404, "Note not found");
    }
}
