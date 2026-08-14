import {
    zodResolver,
} from "@hookform/resolvers/zod";
import axios from "axios";
import {
    ArrowLeft,
    Download,
    Save,
    Trash2,
} from "lucide-react";
import {
    useEffect,
    useState,
} from "react";
import {
    useForm,
} from "react-hook-form";
import {
    Link,
    useNavigate,
    useParams,
} from "react-router-dom";

import {
    deleteFileRequest,
    getFileDownloadRequest,
    getFileRequest,
    updateFileRequest,
} from "../api/filesApi";
import {
    ConfirmDialog,
} from "../components/common/ConfirmDialog";
import {
    PageLoader,
} from "../components/common/PageLoader";
import {
    fileMetadataSchema,
    type FileMetadataFormValues,
} from "../components/files/fileMetadataSchema";
import type {
    VaultFile,
} from "../types/file";
import {
    formatDate,
} from "../utils/formatDate";
import {
    formatFileSize,
} from "../utils/formatFileSize";
import {
    getApiErrorMessage,
} from "../utils/getApiErrorMessage";
import {
    parseTags,
} from "../utils/parseTags";
import {
    triggerDownload,
} from "../utils/triggerDownload";

export function FileDetailPage() {
    const {
        id,
    } = useParams<{
        id: string;
    }>();

    const navigate =
        useNavigate();

    const [
        file,
        setFile,
    ] = useState<
        VaultFile |
        null
    >(null);

    const [
        isLoading,
        setIsLoading,
    ] = useState(true);

    const [
        apiError,
        setApiError,
    ] = useState<
        string |
        null
    >(null);

    const [
        isDownloading,
        setIsDownloading,
    ] = useState(false);

    const [
        isDeleteOpen,
        setIsDeleteOpen,
    ] = useState(false);

    const [
        isDeleting,
        setIsDeleting,
    ] = useState(false);

    const {
        register,
        handleSubmit,
        reset,
        formState: {
            errors,
            isSubmitting,
            isDirty,
        },
    } = useForm<FileMetadataFormValues>({
        resolver:
            zodResolver(
                fileMetadataSchema,
            ),

        defaultValues: {
            tags: "",
            description: "",
        },
    });

    useEffect(() => {
        if (!id) {
            setApiError(
                "File ID is missing",
            );

            setIsLoading(false);
            return;
        }

        const controller =
            new AbortController();

        const loadFile =
            async () => {
                try {
                    const result =
                        await getFileRequest(
                            id,
                            controller.signal,
                        );

                    setFile(result);

                    reset({
                        tags:
                            result.tags.join(
                                ", ",
                            ),

                        description:
                            result.description,
                    });
                } catch (error) {
                    if (
                        axios.isAxiosError(
                            error,
                        ) &&
                        error.code ===
                        "ERR_CANCELED"
                    ) {
                        return;
                    }

                    setApiError(
                        getApiErrorMessage(
                            error,
                            "Unable to load file",
                        ),
                    );
                } finally {
                    if (
                        !controller
                            .signal
                            .aborted
                    ) {
                        setIsLoading(
                            false,
                        );
                    }
                }
            };

        void loadFile();

        return () => {
            controller.abort();
        };
    }, [
        id,
        reset,
    ]);

    const onSubmit = async (
        values:
            FileMetadataFormValues,
    ) => {
        if (!id) {
            return;
        }

        setApiError(null);

        try {
            const updatedFile =
                await updateFileRequest(
                    id,
                    {
                        tags:
                            parseTags(
                                values.tags,
                            ),

                        description:
                            values.description
                                .trim(),
                    },
                );

            setFile(
                updatedFile,
            );

            reset({
                tags:
                    updatedFile.tags
                        .join(", "),

                description:
                    updatedFile
                        .description,
            });
        } catch (error) {
            setApiError(
                getApiErrorMessage(
                    error,
                    "Unable to update file",
                ),
            );
        }
    };

    const handleDownload =
        async () => {
            if (!id) {
                return;
            }

            setIsDownloading(true);
            setApiError(null);

            try {
                const download =
                    await getFileDownloadRequest(
                        id,
                    );

                triggerDownload(
                    download.url,
                );
            } catch (error) {
                setApiError(
                    getApiErrorMessage(
                        error,
                        "Unable to download file",
                    ),
                );
            } finally {
                setIsDownloading(
                    false,
                );
            }
        };

    const handleDelete =
        async () => {
            if (!id) {
                return;
            }

            setIsDeleting(true);

            try {
                await deleteFileRequest(
                    id,
                );

                navigate(
                    "/files",
                    {
                        replace: true,
                    },
                );
            } catch (error) {
                setApiError(
                    getApiErrorMessage(
                        error,
                        "Unable to delete file",
                    ),
                );

                setIsDeleteOpen(
                    false,
                );
            } finally {
                setIsDeleting(
                    false,
                );
            }
        };

    if (isLoading) {
        return <PageLoader />;
    }

    if (!file) {
        return (
            <main className="workspace-page">
                <div className="content-error">
                    <p>
                        {apiError ??
                            "File not found"}
                    </p>

                    <Link
                        className="secondary-button link-button"
                        to="/files"
                    >
                        Back to File Vault
                    </Link>
                </div>
            </main>
        );
    }

    return (
        <main className="workspace-page">
            <Link
                className="back-link"
                to="/files"
            >
                <ArrowLeft
                    size={17}
                    aria-hidden="true"
                />
                Back to File Vault
            </Link>

            <header className="page-header">
                <div>
                    <p className="eyebrow">
                        File details
                    </p>

                    <h1>
                        {
                            file.originalName
                        }
                    </h1>

                    <p>
                        Uploaded{" "}
                        {formatDate(
                            file.createdAt,
                        )}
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

            <div className="file-detail-layout">
                <section className="file-info-card">
                    <h2>
                        File information
                    </h2>

                    <dl>
                        <div>
                            <dt>
                                File name
                            </dt>

                            <dd>
                                {
                                    file.originalName
                                }
                            </dd>
                        </div>

                        <div>
                            <dt>
                                Type
                            </dt>

                            <dd>
                                {
                                    file.mimeType
                                }
                            </dd>
                        </div>

                        <div>
                            <dt>
                                Extension
                            </dt>

                            <dd>
                                {file.extension
                                    .toUpperCase()}
                            </dd>
                        </div>

                        <div>
                            <dt>
                                Size
                            </dt>

                            <dd>
                                {formatFileSize(
                                    file.sizeBytes,
                                )}
                            </dd>
                        </div>

                        <div>
                            <dt>
                                Uploaded
                            </dt>

                            <dd>
                                {formatDate(
                                    file.createdAt,
                                )}
                            </dd>
                        </div>

                        <div>
                            <dt>
                                Updated
                            </dt>

                            <dd>
                                {formatDate(
                                    file.updatedAt,
                                )}
                            </dd>
                        </div>
                    </dl>

                    <button
                        className="secondary-button"
                        type="button"
                        disabled={
                            isDownloading
                        }
                        onClick={() => {
                            void handleDownload();
                        }}
                    >
                        <Download
                            size={18}
                            aria-hidden="true"
                        />

                        {isDownloading
                            ? "Preparing..."
                            : "Download file"}
                    </button>
                </section>

                <form
                    className="file-metadata-editor"
                    onSubmit={
                        handleSubmit(
                            onSubmit,
                        )
                    }
                >
                    <h2>
                        File metadata
                    </h2>

                    <div className="form-field">
                        <label htmlFor="file-tags">
                            Tags
                        </label>

                        <input
                            id="file-tags"
                            type="text"
                            aria-invalid={
                                errors.tags
                                    ? "true"
                                    : "false"
                            }
                            {...register(
                                "tags",
                            )}
                        />

                        {errors.tags && (
                            <p className="field-error">
                                {
                                    errors.tags
                                        .message
                                }
                            </p>
                        )}

                        <p className="field-hint">
                            Separate tags with commas.
                        </p>
                    </div>

                    <div className="form-field">
                        <label htmlFor="file-description">
                            Description
                        </label>

                        <textarea
                            id="file-description"
                            rows={7}
                            aria-invalid={
                                errors.description
                                    ? "true"
                                    : "false"
                            }
                            {...register(
                                "description",
                            )}
                        />

                        {errors.description && (
                            <p className="field-error">
                                {
                                    errors
                                        .description
                                        .message
                                }
                            </p>
                        )}
                    </div>

                    <div className="editor-actions">
                        <button
                            className="primary-button"
                            type="submit"
                            disabled={
                                isSubmitting ||
                                !isDirty
                            }
                        >
                            <Save
                                size={18}
                                aria-hidden="true"
                            />

                            {isSubmitting
                                ? "Saving..."
                                : "Save changes"}
                        </button>

                        <button
                            className="danger-button"
                            type="button"
                            onClick={() => {
                                setIsDeleteOpen(
                                    true,
                                );
                            }}
                        >
                            <Trash2
                                size={18}
                                aria-hidden="true"
                            />
                            Delete file
                        </button>
                    </div>
                </form>
            </div>

            <ConfirmDialog
                isOpen={
                    isDeleteOpen
                }
                title="Delete file?"
                message={
                    `“${file.originalName}” will be permanently removed from S3 and your File Vault.`
                }
                isConfirming={
                    isDeleting
                }
                onCancel={() => {
                    if (
                        !isDeleting
                    ) {
                        setIsDeleteOpen(
                            false,
                        );
                    }
                }}
                onConfirm={() => {
                    void handleDelete();
                }}
            />
        </main>
    );
}