import axios from "axios";
import {
    FolderOpen,
    RefreshCw,
} from "lucide-react";
import {
    useCallback,
    useEffect,
    useState,
} from "react";

import {
    deleteFileRequest,
    getFileDownloadRequest,
    getFilesRequest,
} from "../api/filesApi";
import {
    ConfirmDialog,
} from "../components/common/ConfirmDialog";
import {
    PageLoader,
} from "../components/common/PageLoader";
import {
    PaginationControls,
} from "../components/common/PaginationControls";
import {
    FileCard,
} from "../components/files/FileCard";
import {
    FilesToolbar,
} from "../components/files/FilesToolbar";
import {
    FileUploadPanel,
} from "../components/files/FileUploadPanel";
import {
    useDebouncedValue,
} from "../hooks/useDebouncedValue";
import type {
    FileListData,
    FileSort,
    VaultFile,
} from "../types/file";
import {
    getApiErrorMessage,
} from "../utils/getApiErrorMessage";
import {
    triggerDownload,
} from "../utils/triggerDownload";

const DEFAULT_PAGE_SIZE = 6;

export function FilesPage() {
    const [
        data,
        setData,
    ] = useState<
        FileListData |
        null
    >(null);

    const [
        search,
        setSearch,
    ] = useState("");

    const [
        tag,
        setTag,
    ] = useState("");

    const [
        sort,
        setSort,
    ] = useState<FileSort>(
        "created_desc",
    );

    const [
        page,
        setPage,
    ] = useState(1);

    const [
        isLoading,
        setIsLoading,
    ] = useState(true);

    const [
        error,
        setError,
    ] = useState<
        string |
        null
    >(null);

    const [
        fileToDelete,
        setFileToDelete,
    ] = useState<
        VaultFile |
        null
    >(null);

    const [
        isDeleting,
        setIsDeleting,
    ] = useState(false);

    const debouncedSearch =
        useDebouncedValue(search);

    const debouncedTag =
        useDebouncedValue(tag);

    const loadFiles =
        useCallback(
            async (
                signal?: AbortSignal,
            ) => {
                setIsLoading(true);
                setError(null);

                try {
                    const result =
                        await getFilesRequest(
                            {
                                search:
                                    debouncedSearch
                                        .trim() ||
                                    undefined,

                                tag:
                                    debouncedTag
                                        .trim() ||
                                    undefined,

                                sort,
                                page,

                                limit:
                                    DEFAULT_PAGE_SIZE,
                            },
                            signal,
                        );

                    setData(result);
                } catch (
                requestError
                ) {
                    if (
                        axios.isAxiosError(
                            requestError,
                        ) &&
                        requestError.code ===
                        "ERR_CANCELED"
                    ) {
                        return;
                    }

                    setError(
                        getApiErrorMessage(
                            requestError,
                            "Unable to load files",
                        ),
                    );
                } finally {
                    if (
                        !signal?.aborted
                    ) {
                        setIsLoading(
                            false,
                        );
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
        const controller =
            new AbortController();

        void loadFiles(
            controller.signal,
        );

        return () => {
            controller.abort();
        };
    }, [loadFiles]);

    useEffect(() => {
        setPage(1);
    }, [
        debouncedSearch,
        debouncedTag,
        sort,
    ]);

    const handleDownload =
        async (
            file: VaultFile,
        ) => {
            setError(null);

            try {
                const download =
                    await getFileDownloadRequest(
                        file.id,
                    );

                triggerDownload(
                    download.url,
                );
            } catch (
            downloadError
            ) {
                setError(
                    getApiErrorMessage(
                        downloadError,
                        "Unable to download file",
                    ),
                );
            }
        };

    const handleDelete =
        async () => {
            if (!fileToDelete) {
                return;
            }

            setIsDeleting(true);
            setError(null);

            try {
                await deleteFileRequest(
                    fileToDelete.id,
                );

                setFileToDelete(
                    null,
                );

                const isLastOnPage =
                    data?.files
                        .length === 1 &&
                    page > 1;

                if (isLastOnPage) {
                    setPage(
                        (
                            currentPage,
                        ) =>
                            currentPage -
                            1,
                    );
                } else {
                    await loadFiles();
                }
            } catch (
            deleteError
            ) {
                setError(
                    getApiErrorMessage(
                        deleteError,
                        "Unable to delete file",
                    ),
                );
            } finally {
                setIsDeleting(
                    false,
                );
            }
        };

    const handleUploaded =
        () => {
            if (page === 1) {
                void loadFiles();
            } else {
                setPage(1);
            }
        };

    return (
        <main className="workspace-page">
            <header className="page-header">
                <div>
                    <p className="eyebrow">
                        Your workspace
                    </p>

                    <h1>File Vault</h1>

                    <p>
                        Securely upload,
                        organize and download
                        your private files.
                    </p>
                </div>

                {data && (
                    <div className="count-badge">
                        {
                            data.pagination
                                .totalItems
                        }{" "}
                        {data.pagination
                            .totalItems ===
                            1
                            ? "file"
                            : "files"}
                    </div>
                )}
            </header>

            <FilesToolbar
                search={search}
                tag={tag}
                sort={sort}
                onSearchChange={
                    setSearch
                }
                onTagChange={
                    setTag
                }
                onSortChange={
                    setSort
                }
                onClear={() => {
                    setSearch("");
                    setTag("");
                    setPage(1);
                }}
            />

            <div className="files-layout">
                <section className="files-results">
                    {isLoading &&
                        !data && (
                            <PageLoader />
                        )}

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
                                    void loadFiles();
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
                        data?.files
                            .length ===
                        0 && (
                            <div className="empty-state">
                                <FolderOpen
                                    size={42}
                                    aria-hidden="true"
                                />

                                <h2>
                                    No files found
                                </h2>

                                <p>
                                    {search ||
                                        tag
                                        ? "Try changing your search or filters."
                                        : "Upload your first file to get started."}
                                </p>
                            </div>
                        )}

                    {data &&
                        data.files
                            .length >
                        0 && (
                            <>
                                <div
                                    className={
                                        isLoading
                                            ? "files-grid files-grid-loading"
                                            : "files-grid"
                                    }
                                >
                                    {data.files.map(
                                        (
                                            file,
                                        ) => (
                                            <FileCard
                                                key={
                                                    file.id
                                                }
                                                file={
                                                    file
                                                }
                                                onDownload={
                                                    handleDownload
                                                }
                                                onDelete={
                                                    setFileToDelete
                                                }
                                            />
                                        ),
                                    )}
                                </div>

                                <PaginationControls
                                    pagination={
                                        data.pagination
                                    }
                                    ariaLabel="Files pagination"
                                    onPageChange={
                                        setPage
                                    }
                                />
                            </>
                        )}
                </section>

                <FileUploadPanel
                    onUploaded={
                        handleUploaded
                    }
                />
            </div>

            <ConfirmDialog
                isOpen={
                    fileToDelete !==
                    null
                }
                title="Delete file?"
                message={
                    fileToDelete
                        ? `“${fileToDelete.originalName}” will be permanently removed from your File Vault.`
                        : ""
                }
                isConfirming={
                    isDeleting
                }
                onCancel={() => {
                    if (
                        !isDeleting
                    ) {
                        setFileToDelete(
                            null,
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
