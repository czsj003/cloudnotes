import axios from "axios";
import {
    FileText,
    RefreshCw,
} from "lucide-react";
import {
    useCallback,
    useEffect,
    useState,
} from "react";

import {
    deleteNoteRequest,
    getNotesRequest,
} from "../api/notesApi";
import { ConfirmDialog } from "../components/common/ConfirmDialog";
import { PageLoader } from "../components/common/PageLoader";
import { PaginationControls } from "../components/common/PaginationControls";
import { CreateNoteForm } from "../components/notes/CreateNoteForm";
import { NoteCard } from "../components/notes/NoteCard";
import { NotesToolbar } from "../components/notes/NotesToolbar";
import type {
    Note,
    NoteListData,
    NoteSort,
} from "../types/note";
import { getApiErrorMessage } from "../utils/getApiErrorMessage";
import { useDebouncedValue } from "../hooks/useDebouncedValue";

const DEFAULT_PAGE_SIZE = 6;

export function NotesPage() {
    const [data, setData] =
        useState<NoteListData | null>(null);

    const [search, setSearch] = useState("");
    const [tag, setTag] = useState("");
    const [sort, setSort] =
        useState<NoteSort>("updated_desc");
    const [page, setPage] = useState(1);

    const [isLoading, setIsLoading] =
        useState(true);
    const [error, setError] =
        useState<string | null>(null);

    const [noteToDelete, setNoteToDelete] =
        useState<Note | null>(null);
    const [isDeleting, setIsDeleting] =
        useState(false);

    const debouncedSearch =
        useDebouncedValue(search);
    const debouncedTag =
        useDebouncedValue(tag);

    const loadNotes = useCallback(
        async (signal?: AbortSignal) => {
            setIsLoading(true);
            setError(null);

            try {
                const result = await getNotesRequest(
                    {
                        search:
                            debouncedSearch.trim() || undefined,
                        tag:
                            debouncedTag.trim() || undefined,
                        sort,
                        page,
                        limit: DEFAULT_PAGE_SIZE,
                    },
                    signal,
                );

                setData(result);
            } catch (requestError) {
                if (
                    axios.isAxiosError(requestError) &&
                    requestError.code === "ERR_CANCELED"
                ) {
                    return;
                }

                setError(
                    getApiErrorMessage(
                        requestError,
                        "Unable to load notes",
                    ),
                );
            } finally {
                if (!signal?.aborted) {
                    setIsLoading(false);
                }
            }
        },
        [
            debouncedSearch,
            debouncedTag,
            sort,
            page,
        ],
    );

    useEffect(() => {
        const controller = new AbortController();

        void loadNotes(controller.signal);

        return () => {
            controller.abort();
        };
    }, [loadNotes]);

    useEffect(() => {
        setPage(1);
    }, [debouncedSearch, debouncedTag, sort]);

    const handleDelete = async () => {
        if (!noteToDelete) {
            return;
        }

        setIsDeleting(true);

        try {
            await deleteNoteRequest(noteToDelete.id);
            setNoteToDelete(null);

            const isLastNoteOnPage =
                data?.notes.length === 1 && page > 1;

            if (isLastNoteOnPage) {
                setPage((currentPage) => currentPage - 1);
            } else {
                await loadNotes();
            }
        } catch (deleteError) {
            setError(
                getApiErrorMessage(
                    deleteError,
                    "Unable to delete note",
                ),
            );
        } finally {
            setIsDeleting(false);
        }
    };

    return (
        <main className="workspace-page">
            <header className="page-header">
                <div>
                    <p className="eyebrow">
                        Your workspace
                    </p>

                    <h1>Notes</h1>

                    <p>
                        Capture ideas, organize information and
                        find it again quickly.
                    </p>
                </div>

                {data && (
                    <div className="count-badge">
                        {data.pagination.totalItems}{" "}
                        {data.pagination.totalItems === 1
                            ? "note"
                            : "notes"}
                    </div>
                )}
            </header>

            <NotesToolbar
                search={search}
                tag={tag}
                sort={sort}
                onSearchChange={setSearch}
                onTagChange={setTag}
                onSortChange={setSort}
                onClear={() => {
                    setSearch("");
                    setTag("");
                    setPage(1);
                }}
            />

            <div className="notes-layout">
                <section className="notes-results">
                    {isLoading && !data && <PageLoader />}

                    {error && (
                        <div
                            className="content-error"
                            role="alert"
                        >
                            <p>{error}</p>

                            <button
                                className="secondary-button"
                                type="button"
                                onClick={() => {
                                    void loadNotes();
                                }}
                            >
                                <RefreshCw
                                    size={17}
                                    aria-hidden="true"
                                />
                                Try again
                            </button>
                        </div>
                    )}

                    {!isLoading &&
                        !error &&
                        data?.notes.length === 0 && (
                            <div className="empty-state">
                                <FileText
                                    size={42}
                                    aria-hidden="true"
                                />

                                <h2>No notes found</h2>

                                <p>
                                    {search || tag
                                        ? "Try changing your search or filters."
                                        : "Create your first note to get started."}
                                </p>
                            </div>
                        )}

                    {data && data.notes.length > 0 && (
                        <>
                            <div
                                className={
                                    isLoading
                                        ? "notes-grid notes-grid-loading"
                                        : "notes-grid"
                                }
                            >
                                {data.notes.map((note) => (
                                    <NoteCard
                                        key={note.id}
                                        note={note}
                                        onDelete={setNoteToDelete}
                                    />
                                ))}
                            </div>

                            <PaginationControls
                                pagination={data.pagination}
                                ariaLabel="Notes pagination"
                                onPageChange={setPage}
                            />
                        </>
                    )}
                </section>

                <CreateNoteForm
                    onCreated={() => {
                        setPage(1);
                        void loadNotes();
                    }}
                />
            </div>

            <ConfirmDialog
                isOpen={noteToDelete !== null}
                title="Delete note?"
                message={
                    noteToDelete
                        ? `“${noteToDelete.title}” will be permanently deleted.`
                        : ""
                }
                isConfirming={isDeleting}
                onCancel={() => {
                    if (!isDeleting) {
                        setNoteToDelete(null);
                    }
                }}
                onConfirm={() => {
                    void handleDelete();
                }}
            />
        </main>
    );
}
