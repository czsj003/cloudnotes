import type {
    Pagination,
} from "./note";

export interface VaultFile {
    id: string;
    originalName: string;
    mimeType: string;
    extension: string;
    sizeBytes: number;
    tags: string[];
    description: string;
    createdAt: string;
    updatedAt: string;
}

export interface FileListData {
    files: VaultFile[];
    pagination: Pagination;
}

export type FileSort =
    | "created_desc"
    | "created_asc"
    | "name_asc"
    | "name_desc"
    | "size_asc"
    | "size_desc";

export interface FileListQuery {
    search?: string;
    tag?: string;
    sort?: FileSort;
    page?: number;
    limit?: number;
}

export interface UploadFilePayload {
    file: File;
    tags: string[];
    description: string;
}

export interface UpdateFileMetadataPayload {
    tags?: string[];
    description?: string;
}

export interface FileDownload {
    url: string;
    expiresAt: string;
}