import type {
    PublicFile,
} from "./file.js";
import type {
    PublicNote,
} from "./note.js";

export interface DashboardSummary {
    notesCount: number;
    filesCount: number;
    storageUsedBytes: number;
    storageLimitBytes: number;
    storageRemainingBytes: number;
    storageUsagePercentage: number;
}

export interface DashboardData {
    summary: DashboardSummary;
    recentNotes: PublicNote[];
    recentFiles: PublicFile[];
}