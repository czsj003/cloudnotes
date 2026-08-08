import {
    Clock3,
    Pencil,
    Trash2,
} from "lucide-react";
import { Link } from "react-router-dom";

import type { Note } from "../../types/note";
import { formatDate } from "../../utils/formatDate";
import { truncateText } from "../../utils/truncateText";

interface NoteCardProps {
    note: Note;
    onDelete: (note: Note) => void;
}

export function NoteCard({
    note,
    onDelete,
}: NoteCardProps) {
    return (
        <article className="note-card">
            <div className="note-card-header">
                <div>
                    <h2>
                        <Link to={`/notes/${note.id}`}>
                            {note.title}
                        </Link>
                    </h2>

                    <div className="note-date">
                        <Clock3 size={15} aria-hidden="true" />
                        Updated {formatDate(note.updatedAt)}
                    </div>
                </div>

                <div className="note-actions">
                    <Link
                        className="icon-button"
                        to={`/notes/${note.id}`}
                        aria-label={`Edit ${note.title}`}
                    >
                        <Pencil size={17} aria-hidden="true" />
                    </Link>

                    <button
                        className="icon-button danger-icon-button"
                        type="button"
                        aria-label={`Delete ${note.title}`}
                        onClick={() => onDelete(note)}
                    >
                        <Trash2 size={17} aria-hidden="true" />
                    </button>
                </div>
            </div>

            <p className="note-preview">
                {truncateText(note.content)}
            </p>

            {note.tags.length > 0 && (
                <div
                    className="tag-list"
                    aria-label="Note tags"
                >
                    {note.tags.map((tag) => (
                        <span
                            className="tag"
                            key={tag}
                        >
                            {tag}
                        </span>
                    ))}
                </div>
            )}
        </article>
    );
}