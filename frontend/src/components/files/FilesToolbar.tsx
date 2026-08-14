import {
    Search,
    X,
} from "lucide-react";

import type {
    FileSort,
} from "../../types/file";

interface FilesToolbarProps {
    search: string;
    tag: string;
    sort: FileSort;
    onSearchChange:
    (value: string) => void;
    onTagChange:
    (value: string) => void;
    onSortChange:
    (value: FileSort) => void;
    onClear: () => void;
}

export function FilesToolbar({
    search,
    tag,
    sort,
    onSearchChange,
    onTagChange,
    onSortChange,
    onClear,
}: FilesToolbarProps) {
    const hasFilters =
        search.length > 0 ||
        tag.length > 0;

    return (
        <section
            className="files-toolbar"
            aria-label="File filters"
        >
            <div className="search-control">
                <Search
                    size={18}
                    aria-hidden="true"
                />

                <input
                    type="search"
                    value={search}
                    placeholder="Search files..."
                    aria-label="Search files"
                    onChange={(event) => {
                        onSearchChange(
                            event.target.value,
                        );
                    }}
                />
            </div>

            <input
                className="tag-filter-input"
                type="text"
                value={tag}
                placeholder="Filter by tag"
                aria-label="Filter files by tag"
                onChange={(event) => {
                    onTagChange(
                        event.target.value,
                    );
                }}
            />

            <select
                value={sort}
                aria-label="Sort files"
                onChange={(event) => {
                    onSortChange(
                        event.target
                            .value as
                        FileSort,
                    );
                }}
            >
                <option value="created_desc">
                    Newest uploaded
                </option>

                <option value="created_asc">
                    Oldest uploaded
                </option>

                <option value="name_asc">
                    Name A–Z
                </option>

                <option value="name_desc">
                    Name Z–A
                </option>

                <option value="size_asc">
                    Smallest first
                </option>

                <option value="size_desc">
                    Largest first
                </option>
            </select>

            {hasFilters && (
                <button
                    className="clear-filter-button"
                    type="button"
                    onClick={onClear}
                >
                    <X
                        size={16}
                        aria-hidden="true"
                    />
                    Clear
                </button>
            )}
        </section>
    );
}