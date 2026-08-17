import type {
    VaultFile,
} from "./file";
import type {
    Note,
} from "./note";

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
    recentNotes: Note[];
    recentFiles: VaultFile[];
}