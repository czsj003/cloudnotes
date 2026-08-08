import {
    Search,
    X,
} from "lucide-react";

import type {
    NoteSort,
} from "../../types/note";

interface NotesToolbarProps {
    search: string;
    tag: string;
    sort: NoteSort;
    onSearchChange: (value: string) => void;
    onTagChange: (value: string) => void;
    onSortChange: (value: NoteSort) => void;
    onClear: () => void;
}

export function NotesToolbar({
    search,
    tag,
    sort,
    onSearchChange,
    onTagChange,
    onSortChange,
    onClear,
}: NotesToolbarProps) {
    const hasFilters =
        search.length > 0 || tag.length > 0;

    return (
        <section
            className="notes-toolbar"
            aria-label="Note filters"
        >
            <div className="search-control">
                <Search size={18} aria-hidden="true" />

                <input
                    type="search"
                    value={search}
                    placeholder="Search notes..."
                    aria-label="Search notes"
                    onChange={(event) => {
                        onSearchChange(event.target.value);
                    }}
                />
            </div>

            <input
                className="tag-filter-input"
                type="text"
                value={tag}
                placeholder="Filter by tag"
                aria-label="Filter by tag"
                onChange={(event) => {
                    onTagChange(event.target.value);
                }}
            />

            <select
                value={sort}
                aria-label="Sort notes"
                onChange={(event) => {
                    onSortChange(
                        event.target.value as NoteSort,
                    );
                }}
            >
                <option value="updated_desc">
                    Recently updated
                </option>

                <option value="updated_asc">
                    Least recently updated
                </option>

                <option value="created_desc">
                    Newest created
                </option>

                <option value="created_asc">
                    Oldest created
                </option>

                <option value="title_asc">
                    Title A–Z
                </option>

                <option value="title_desc">
                    Title Z–A
                </option>
            </select>

            {hasFilters && (
                <button
                    className="clear-filter-button"
                    type="button"
                    onClick={onClear}
                >
                    <X size={16} aria-hidden="true" />
                    Clear
                </button>
            )}
        </section>
    );
}