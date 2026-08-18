import type {
    ApiSuccessResponse,
} from "../types/auth";
import type {
    CreateNotePayload,
    Note,
    NoteListData,
    NoteListQuery,
    UpdateNotePayload,
} from "../types/note";
import { showToast } from "../utils/toast";
import { api } from "./axios";

export async function getNotesRequest(
    query: NoteListQuery,
    signal?: AbortSignal,
): Promise<NoteListData> {
    const response = await api.get<
        ApiSuccessResponse<NoteListData>
    >("/notes", {
        params: query,
        signal,
    });

    return response.data.data;
}

export async function getNoteRequest(
    noteId: string,
    signal?: AbortSignal,
): Promise<Note> {
    const response = await api.get<
        ApiSuccessResponse<{ note: Note }>
    >(`/notes/${noteId}`, {
        signal,
    });

    return response.data.data.note;
}

export async function createNoteRequest(
    payload: CreateNotePayload,
): Promise<Note> {
    const response = await api.post<
        ApiSuccessResponse<{ note: Note }>
    >("/notes", payload);

    showToast({
        message: "Note created successfully.",
    });

    return response.data.data.note;
}

export async function updateNoteRequest(
    noteId: string,
    payload: UpdateNotePayload,
): Promise<Note> {
    const response = await api.patch<
        ApiSuccessResponse<{ note: Note }>
    >(`/notes/${noteId}`, payload);

    showToast({
        message: "Note changes saved.",
    });

    return response.data.data.note;
}

export async function deleteNoteRequest(
    noteId: string,
): Promise<void> {
    await api.delete(`/notes/${noteId}`);

    showToast({
        message: "Note deleted successfully.",
        variant: "info",
    });
}
