export type StorageUsageLevel =
    | "normal"
    | "warning"
    | "critical"
    | "full";

export interface StorageUsageStatus {
    level: StorageUsageLevel;
    message: string | null;
}

export function getStorageUsageStatus(
    percentage: number,
): StorageUsageStatus {
    if (percentage >= 100) {
        return {
            level: "full",
            message:
                "Your storage is full. Delete files before uploading another file.",
        };
    }

    if (percentage >= 95) {
        return {
            level: "critical",
            message:
                "Your storage is almost full. Consider deleting files you no longer need.",
        };
    }

    if (percentage >= 80) {
        return {
            level: "warning",
            message:
                "You have used more than 80% of your available storage.",
        };
    }

    return {
        level: "normal",
        message: null,
    };
}
