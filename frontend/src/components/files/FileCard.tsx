import {
    CalendarDays,
    Download,
    FileImage,
    FileText,
    FileType,
    Pencil,
    Trash2,
} from "lucide-react";
import {
    Link,
} from "react-router-dom";
import {
    useState,
} from "react";

import type {
    VaultFile,
} from "../../types/file";
import {
    formatDate,
} from "../../utils/formatDate";
import {
    formatFileSize,
} from "../../utils/formatFileSize";

interface FileCardProps {
    file: VaultFile;
    onDownload:
    (file: VaultFile) =>
        Promise<void>;
    onDelete:
    (file: VaultFile) => void;
}

function getFileIcon(
    file: VaultFile,
) {
    if (
        file.mimeType.startsWith(
            "image/",
        )
    ) {
        return FileImage;
    }

    if (
        file.extension === "doc" ||
        file.extension === "docx"
    ) {
        return FileType;
    }

    return FileText;
}

export function FileCard({
    file,
    onDownload,
    onDelete,
}: FileCardProps) {
    const [
        isDownloading,
        setIsDownloading,
    ] = useState(false);

    const Icon =
        getFileIcon(file);

    const handleDownload =
        async () => {
            setIsDownloading(true);

            try {
                await onDownload(file);
            } finally {
                setIsDownloading(false);
            }
        };

    return (
        <article className="file-card">
            <div className="file-card-header">
                <div className="file-icon">
                    <Icon
                        size={25}
                        aria-hidden="true"
                    />
                </div>

                <div className="file-actions">
                    <button
                        className="icon-button"
                        type="button"
                        aria-label={
                            `Download ${file.originalName}`
                        }
                        disabled={
                            isDownloading
                        }
                        onClick={() => {
                            void handleDownload();
                        }}
                    >
                        <Download
                            size={17}
                            aria-hidden="true"
                        />
                    </button>

                    <Link
                        className="icon-button"
                        to={`/files/${file.id}`}
                        aria-label={
                            `Edit ${file.originalName}`
                        }
                    >
                        <Pencil
                            size={17}
                            aria-hidden="true"
                        />
                    </Link>

                    <button
                        className="icon-button danger-icon-button"
                        type="button"
                        aria-label={
                            `Delete ${file.originalName}`
                        }
                        onClick={() => {
                            onDelete(file);
                        }}
                    >
                        <Trash2
                            size={17}
                            aria-hidden="true"
                        />
                    </button>
                </div>
            </div>

            <h2>
                <Link
                    to={`/files/${file.id}`}
                >
                    {file.originalName}
                </Link>
            </h2>

            <div className="file-meta">
                <span>
                    {formatFileSize(
                        file.sizeBytes,
                    )}
                </span>

                <span>
                    {file.extension
                        .toUpperCase()}
                </span>
            </div>

            <p className="file-description">
                {file.description ||
                    "No description"}
            </p>

            <div className="file-date">
                <CalendarDays
                    size={14}
                    aria-hidden="true"
                />

                Uploaded{" "}
                {formatDate(
                    file.createdAt,
                )}
            </div>

            {file.tags.length > 0 && (
                <div
                    className="tag-list"
                    aria-label="File tags"
                >
                    {file.tags.map(
                        (tag) => (
                            <span
                                className="tag"
                                key={tag}
                            >
                                {tag}
                            </span>
                        ),
                    )}
                </div>
            )}
        </article>
    );
}