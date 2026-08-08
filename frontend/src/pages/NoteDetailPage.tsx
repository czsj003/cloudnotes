import { zodResolver } from "@hookform/resolvers/zod";
import axios from "axios";
import {
    ArrowLeft,
    Save,
    Trash2,
} from "lucide-react";
import {
    useEffect,
    useState,
} from "react";
import { useForm } from "react-hook-form";
import {
    Link,
    useNavigate,
    useParams,
} from "react-router-dom";

import {
    deleteNoteRequest,
    getNoteRequest,
    updateNoteRequest,
} from "../api/notesApi";
import { ConfirmDialog } from "../components/common/ConfirmDialog";
import { PageLoader } from "../components/common/PageLoader";
import {
    noteFormSchema,
    type NoteFormValues,
} from "../components/notes/noteFormSchema";
import type { Note } from "../types/note";
import { formatDate } from "../utils/formatDate";
import { getApiErrorMessage } from "../utils/getApiErrorMessage";
import { parseTags } from "../utils/parseTags";

export function NoteDetailPage() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    const [note, setNote] =
        useState<Note | null>(null);
    const [isLoading, setIsLoading] =
        useState(true);
    const [apiError, setApiError] =
        useState<string | null>(null);
    const [isDeleteOpen, setIsDeleteOpen] =
        useState(false);
    const [isDeleting, setIsDeleting] =
        useState(false);

    const {
        register,
        handleSubmit,
        reset,
        formState: {
            errors,
            isSubmitting,
            isDirty,
        },
    } = useForm<NoteFormValues>({
        resolver: zodResolver(noteFormSchema),
        defaultValues: {
            title: "",
            content: "",
            tags: "",
        },
    });

    useEffect(() => {
        if (!id) {
            setApiError("Note ID is missing");
            setIsLoading(false);
            return;
        }

        const controller = new AbortController();

        const loadNote = async () => {
            try {
                const result = await getNoteRequest(
                    id,
                    controller.signal,
                );

                setNote(result);

                reset({
                    title: result.title,
                    content: result.content,
                    tags: result.tags.join(", "),
                });
            } catch (error) {
                if (
                    axios.isAxiosError(error) &&
                    error.code === "ERR_CANCELED"
                ) {
                    return;
                }

                setApiError(
                    getApiErrorMessage(
                        error,
                        "Unable to load note",
                    ),
                );
            } finally {
                if (!controller.signal.aborted) {
                    setIsLoading(false);
                }
            }
        };

        void loadNote();

        return () => {
            controller.abort();
        };
    }, [id, reset]);

    const onSubmit = async (
        values: NoteFormValues,
    ) => {
        if (!id) {
            return;
        }

        setApiError(null);

        try {
            const updatedNote =
                await updateNoteRequest(id, {
                    title: values.title,
                    content: values.content,
                    tags: parseTags(values.tags),
                });

            setNote(updatedNote);

            reset({
                title: updatedNote.title,
                content: updatedNote.content,
                tags: updatedNote.tags.join(", "),
            });
        } catch (error) {
            setApiError(
                getApiErrorMessage(
                    error,
                    "Unable to update note",
                ),
            );
        }
    };

    const handleDelete = async () => {
        if (!id) {
            return;
        }

        setIsDeleting(true);

        try {
            await deleteNoteRequest(id);
            navigate("/notes", {
                replace: true,
            });
        } catch (error) {
            setApiError(
                getApiErrorMessage(
                    error,
                    "Unable to delete note",
                ),
            );
            setIsDeleteOpen(false);
        } finally {
            setIsDeleting(false);
        }
    };

    if (isLoading) {
        return <PageLoader />;
    }

    if (!note) {
        return (
            <main className="workspace-page">
                <div className="content-error">
                    <p>
                        {apiError ?? "Note not found"}
                    </p>

                    <Link
                        className="secondary-button link-button"
                        to="/notes"
                    >
                        Back to Notes
                    </Link>
                </div>
            </main>
        );
    }

    return (
        <main className="workspace-page">
            <Link
                className="back-link"
                to="/notes"
            >
                <ArrowLeft size={17} aria-hidden="true" />
                Back to Notes
            </Link>

            <header className="page-header">
                <div>
                    <p className="eyebrow">
                        Edit note
                    </p>

                    <h1>{note.title}</h1>

                    <p>
                        Last updated {formatDate(note.updatedAt)}
                    </p>
                </div>
            </header>

            {apiError && (
                <div
                    className="form-alert"
                    role="alert"
                >
                    {apiError}
                </div>
            )}

            <form
                className="note-editor"
                onSubmit={handleSubmit(onSubmit)}
                noValidate
            >
                <div className="form-field">
                    <label htmlFor="edit-note-title">
                        Title
                    </label>

                    <input
                        id="edit-note-title"
                        type="text"
                        {...register("title")}
                        aria-invalid={Boolean(errors.title)}
                    />

                    {errors.title && (
                        <p className="field-error">
                            {errors.title.message}
                        </p>
                    )}
                </div>

                <div className="form-field">
                    <label htmlFor="edit-note-content">
                        Content
                    </label>

                    <textarea
                        id="edit-note-content"
                        rows={18}
                        {...register("content")}
                        aria-invalid={Boolean(errors.content)}
                    />

                    {errors.content && (
                        <p className="field-error">
                            {errors.content.message}
                        </p>
                    )}
                </div>

                <div className="form-field">
                    <label htmlFor="edit-note-tags">
                        Tags
                    </label>

                    <input
                        id="edit-note-tags"
                        type="text"
                        {...register("tags")}
                        aria-invalid={Boolean(errors.tags)}
                    />

                    <p className="field-hint">
                        Separate tags with commas.
                    </p>

                    {errors.tags && (
                        <p className="field-error">
                            {errors.tags.message}
                        </p>
                    )}
                </div>

                <div className="editor-actions">
                    <button
                        className="primary-button"
                        type="submit"
                        disabled={isSubmitting || !isDirty}
                    >
                        <Save size={18} aria-hidden="true" />

                        {isSubmitting
                            ? "Saving..."
                            : "Save changes"}
                    </button>

                    <button
                        className="danger-button"
                        type="button"
                        onClick={() => {
                            setIsDeleteOpen(true);
                        }}
                    >
                        <Trash2 size={18} aria-hidden="true" />
                        Delete note
                    </button>
                </div>
            </form>

            <ConfirmDialog
                isOpen={isDeleteOpen}
                title="Delete note?"
                message={`“${note.title}” will be permanently deleted.`}
                isConfirming={isDeleting}
                onCancel={() => {
                    if (!isDeleting) {
                        setIsDeleteOpen(false);
                    }
                }}
                onConfirm={() => {
                    void handleDelete();
                }}
            />
        </main>
    );
}