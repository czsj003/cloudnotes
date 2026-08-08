export interface Note {
    id: string;
    title: string;
    content: string;
    tags: string[];
    createdAt: string;
    updatedAt: string;
}

export interface Pagination {
    page: number;
    limit: number;
    totalItems: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
}

export interface NoteListData {
    notes: Note[];
    pagination: Pagination;
}

export interface CreateNotePayload {
    title: string;
    content?: string;
    tags?: string[];
}

export interface UpdateNotePayload {
    title?: string;
    content?: string;
    tags?: string[];
}

export type NoteSort =
    | "updated_desc"
    | "updated_asc"
    | "created_desc"
    | "created_asc"
    | "title_asc"
    | "title_desc";

export interface NoteListQuery {
    search?: string;
    tag?: string;
    sort?: NoteSort;
    page?: number;
    limit?: number;
}