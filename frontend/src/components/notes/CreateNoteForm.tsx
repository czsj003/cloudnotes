import { zodResolver } from "@hookform/resolvers/zod";
import { Plus } from "lucide-react";
import {
    useState,
} from "react";
import { useForm } from "react-hook-form";

import { createNoteRequest } from "../../api/notesApi";
import type { Note } from "../../types/note";
import { getApiErrorMessage } from "../../utils/getApiErrorMessage";
import { parseTags } from "../../utils/parseTags";
import {
    noteFormSchema,
    type NoteFormValues,
} from "./noteFormSchema";

interface CreateNoteFormProps {
    onCreated: (note: Note) => void;
}

export function CreateNoteForm({
    onCreated,
}: CreateNoteFormProps) {
    const [apiError, setApiError] =
        useState<string | null>(null);

    const {
        register,
        handleSubmit,
        reset,
        formState: {
            errors,
            isSubmitting,
        },
    } = useForm<NoteFormValues>({
        resolver: zodResolver(noteFormSchema),
        defaultValues: {
            title: "",
            content: "",
            tags: "",
        },
    });

    const onSubmit = async (
        values: NoteFormValues,
    ) => {
        setApiError(null);

        try {
            const note = await createNoteRequest({
                title: values.title,
                content: values.content,
                tags: parseTags(values.tags),
            });

            reset();
            onCreated(note);
        } catch (error) {
            setApiError(
                getApiErrorMessage(
                    error,
                    "Unable to create note",
                ),
            );
        }
    };

    return (
        <section className="create-note-panel">
            <div className="section-heading">
                <div>
                    <p className="eyebrow">New note</p>
                    <h2>Create a note</h2>
                </div>
            </div>

            {apiError && (
                <div
                    className="form-alert"
                    role="alert"
                >
                    {apiError}
                </div>
            )}

            <form
                onSubmit={handleSubmit(onSubmit)}
                noValidate
            >
                <div className="form-field">
                    <label htmlFor="new-note-title">
                        Title
                    </label>

                    <input
                        id="new-note-title"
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
                    <label htmlFor="new-note-content">
                        Content
                    </label>

                    <textarea
                        id="new-note-content"
                        rows={8}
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
                    <label htmlFor="new-note-tags">
                        Tags
                    </label>

                    <input
                        id="new-note-tags"
                        type="text"
                        placeholder="react, interview, important"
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

                <button
                    className="primary-button"
                    type="submit"
                    disabled={isSubmitting}
                >
                    <Plus size={18} aria-hidden="true" />

                    {isSubmitting
                        ? "Creating..."
                        : "Create note"}
                </button>
            </form>
        </section>
    );
}