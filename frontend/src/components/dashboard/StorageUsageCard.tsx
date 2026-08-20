import type {
    DashboardSummary,
} from "../../types/dashboard";
import {
    formatFileSize,
} from "../../utils/formatFileSize";
import {
    getStorageUsageStatus,
} from "../../utils/getStorageUsageStatus";

interface StorageUsageCardProps {
    summary: DashboardSummary;
}

export function StorageUsageCard({
    summary,
}: StorageUsageCardProps) {
    const status = getStorageUsageStatus(
        summary.storageUsagePercentage,
    );
    const visiblePercentage = Math.min(
        summary.storageUsagePercentage,
        100,
    );

    return (
        <section
            className={`storage-card storage-card-${status.level}`}
        >
            <div className="storage-heading">
                <div>
                    <p className="eyebrow">Storage</p>
                    <h2>Storage usage</h2>
                </div>

                <strong>
                    {summary.storageUsagePercentage}%
                </strong>
            </div>

            <div
                className="storage-progress-track"
                role="progressbar"
                aria-label="Storage used"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={visiblePercentage}
            >
                <div
                    className="storage-progress-value"
                    style={{
                        width: `${visiblePercentage}%`,
                    }}
                />
            </div>

            <div className="storage-details">
                <span>
                    {formatFileSize(summary.storageUsedBytes)} used
                </span>
                <span>
                    {formatFileSize(summary.storageRemainingBytes)} available
                </span>
                <span>
                    {formatFileSize(summary.storageLimitBytes)} total
                </span>
            </div>

            {status.message && (
                <p
                    className="storage-warning"
                    role={
                        status.level === "critical" ||
                        status.level === "full"
                            ? "alert"
                            : "status"
                    }
                >
                    {status.message}
                </p>
            )}
        </section>
    );
}
