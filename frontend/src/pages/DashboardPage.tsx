import axios from "axios";
import {
    FileText,
    Files,
    HardDrive,
    RefreshCw,
} from "lucide-react";
import {
    useCallback,
    useEffect,
    useState,
} from "react";
import {
    Link,
} from "react-router-dom";

import {
    getDashboardRequest,
} from "../api/dashboardApi";
import {
    PageLoader,
} from "../components/common/PageLoader";
import {
    useAuth,
} from "../hooks/useAuth";
import type {
    DashboardData,
} from "../types/dashboard";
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
    truncateText,
} from "../utils/truncateText";

export function DashboardPage() {
    const {
        user,
    } = useAuth();

    const [
        dashboard,
        setDashboard,
    ] = useState<
        DashboardData |
        null
    >(null);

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

    const loadDashboard =
        useCallback(
            async (
                signal?: AbortSignal,
            ) => {
                setIsLoading(true);
                setError(null);

                try {
                    const result =
                        await getDashboardRequest(
                            signal,
                        );

                    setDashboard(result);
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
                            "Unable to load dashboard",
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
            [],
        );

    useEffect(() => {
        const controller =
            new AbortController();

        void loadDashboard(
            controller.signal,
        );

        return () => {
            controller.abort();
        };
    }, [loadDashboard]);

    if (
        isLoading &&
        !dashboard
    ) {
        return <PageLoader />;
    }

    if (
        error &&
        !dashboard
    ) {
        return (
            <main className="workspace-page">
                <div
                    className="content-error"
                    role="alert"
                >
                    <p>{error}</p>

                    <button
                        className="secondary-button"
                        type="button"
                        onClick={() => {
                            void loadDashboard();
                        }}
                    >
                        <RefreshCw
                            size={17}
                            aria-hidden="true"
                        />

                        Try again
                    </button>
                </div>
            </main>
        );
    }

    if (!dashboard) {
        return null;
    }

    const {
        summary,
        recentNotes,
        recentFiles,
    } = dashboard;

    return (
        <main className="workspace-page">
            <header className="page-header">
                <div>
                    <p className="eyebrow">
                        Cloud Notes
                    </p>

                    <h1>
                        Welcome,{" "}
                        {user?.name}
                    </h1>

                    <p>
                        Here is an overview
                        of your private
                        cloud workspace.
                    </p>
                </div>

                {isLoading && (
                    <div
                        className="count-badge"
                        role="status"
                    >
                        Refreshing...
                    </div>
                )}
            </header>

            {error && (
                <div
                    className="form-alert"
                    role="alert"
                >
                    {error}
                </div>
            )}

            <section
                className="dashboard-stats-grid"
                aria-label="Workspace statistics"
            >
                <Link
                    className="dashboard-stat-card"
                    to="/notes"
                >
                    <div className="dashboard-stat-icon">
                        <FileText
                            size={25}
                            aria-hidden="true"
                        />
                    </div>

                    <div>
                        <span>
                            Notes
                        </span>

                        <strong>
                            {
                                summary
                                    .notesCount
                            }
                        </strong>
                    </div>
                </Link>

                <Link
                    className="dashboard-stat-card"
                    to="/files"
                >
                    <div className="dashboard-stat-icon">
                        <Files
                            size={25}
                            aria-hidden="true"
                        />
                    </div>

                    <div>
                        <span>
                            Files
                        </span>

                        <strong>
                            {
                                summary
                                    .filesCount
                            }
                        </strong>
                    </div>
                </Link>

                <div className="dashboard-stat-card">
                    <div className="dashboard-stat-icon">
                        <HardDrive
                            size={25}
                            aria-hidden="true"
                        />
                    </div>

                    <div>
                        <span>
                            Storage used
                        </span>

                        <strong>
                            {formatFileSize(
                                summary
                                    .storageUsedBytes,
                            )}
                        </strong>
                    </div>
                </div>
            </section>

            <section className="storage-card">
                <div className="storage-heading">
                    <div>
                        <p className="eyebrow">
                            Storage
                        </p>

                        <h2>
                            Storage usage
                        </h2>
                    </div>

                    <strong>
                        {
                            summary
                                .storageUsagePercentage
                        }
                        %
                    </strong>
                </div>

                <div
                    className="storage-progress-track"
                    role="progressbar"
                    aria-label="Storage used"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={
                        summary
                            .storageUsagePercentage
                    }
                >
                    <div
                        className="storage-progress-value"
                        style={{
                            width:
                                `${summary.storageUsagePercentage}%`,
                        }}
                    />
                </div>

                <div className="storage-details">
                    <span>
                        {formatFileSize(
                            summary
                                .storageUsedBytes,
                        )}{" "}
                        used
                    </span>

                    <span>
                        {formatFileSize(
                            summary
                                .storageRemainingBytes,
                        )}{" "}
                        available
                    </span>

                    <span>
                        {formatFileSize(
                            summary
                                .storageLimitBytes,
                        )}{" "}
                        total
                    </span>
                </div>
            </section>

            <div className="dashboard-recent-grid">
                <section className="recent-panel">
                    <div className="recent-panel-header">
                        <div>
                            <p className="eyebrow">
                                Notes
                            </p>

                            <h2>
                                Recently edited
                            </h2>
                        </div>

                        <Link to="/notes">
                            View all
                        </Link>
                    </div>

                    {recentNotes.length ===
                        0 ? (
                        <div className="recent-empty">
                            <FileText
                                size={30}
                                aria-hidden="true"
                            />

                            <p>
                                No notes yet.
                            </p>

                            <Link to="/notes">
                                Create a note
                            </Link>
                        </div>
                    ) : (
                        <div className="recent-list">
                            {recentNotes.map(
                                (note) => (
                                    <Link
                                        className="recent-item"
                                        to={
                                            `/notes/${note.id}`
                                        }
                                        key={
                                            note.id
                                        }
                                    >
                                        <div>
                                            <strong>
                                                {
                                                    note.title
                                                }
                                            </strong>

                                            <p>
                                                {truncateText(
                                                    note.content ||
                                                    "No content",
                                                    90,
                                                )}
                                            </p>
                                        </div>

                                        <time
                                            dateTime={
                                                note.updatedAt
                                            }
                                        >
                                            {formatDate(
                                                note.updatedAt,
                                            )}
                                        </time>
                                    </Link>
                                ),
                            )}
                        </div>
                    )}
                </section>

                <section className="recent-panel">
                    <div className="recent-panel-header">
                        <div>
                            <p className="eyebrow">
                                Files
                            </p>

                            <h2>
                                Recently uploaded
                            </h2>
                        </div>

                        <Link to="/files">
                            View all
                        </Link>
                    </div>

                    {recentFiles.length ===
                        0 ? (
                        <div className="recent-empty">
                            <HardDrive
                                size={30}
                                aria-hidden="true"
                            />

                            <p>
                                No files yet.
                            </p>

                            <Link to="/files">
                                Upload a file
                            </Link>
                        </div>
                    ) : (
                        <div className="recent-list">
                            {recentFiles.map(
                                (file) => (
                                    <Link
                                        className="recent-item"
                                        to={
                                            `/files/${file.id}`
                                        }
                                        key={
                                            file.id
                                        }
                                    >
                                        <div>
                                            <strong>
                                                {
                                                    file.originalName
                                                }
                                            </strong>

                                            <p>
                                                {formatFileSize(
                                                    file.sizeBytes,
                                                )}{" "}
                                                ·{" "}
                                                {file.extension
                                                    .toUpperCase()}
                                            </p>
                                        </div>

                                        <time
                                            dateTime={
                                                file.createdAt
                                            }
                                        >
                                            {formatDate(
                                                file.createdAt,
                                            )}
                                        </time>
                                    </Link>
                                ),
                            )}
                        </div>
                    )}
                </section>
            </div>
        </main>
    );
}