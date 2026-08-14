import {
    ChevronLeft,
    ChevronRight,
} from "lucide-react";

import type {
    Pagination,
} from "../../types/note";

interface PaginationControlsProps {
    pagination: Pagination;
    onPageChange: (page: number) => void;
    ariaLabel?: string;
}

export function PaginationControls({
    pagination,
    onPageChange,
    ariaLabel = "Pagination",
}: PaginationControlsProps) {
    if (pagination.totalPages <= 1) {
        return null;
    }

    return (
        <nav
            className="pagination"
            aria-label={ariaLabel}
        >
            <button
                className="secondary-button"
                type="button"
                disabled={!pagination.hasPreviousPage}
                onClick={() => {
                    onPageChange(pagination.page - 1);
                }}
            >
                <ChevronLeft size={17} aria-hidden="true" />
                Previous
            </button>

            <p>
                Page {pagination.page} of{" "}
                {pagination.totalPages}
            </p>

            <button
                className="secondary-button"
                type="button"
                disabled={!pagination.hasNextPage}
                onClick={() => {
                    onPageChange(pagination.page + 1);
                }}
            >
                Next
                <ChevronRight size={17} aria-hidden="true" />
            </button>
        </nav>
    );
}
