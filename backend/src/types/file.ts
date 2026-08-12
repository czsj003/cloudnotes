import type {
    IStoredFile,
} from "../models/StoredFile.js";

export interface PublicFile {
    id: string;
    originalName: string;
    mimeType: string;
    extension: string;
    sizeBytes: number;
    tags: string[];
    description: string;
    createdAt: Date;
    updatedAt: Date;
}

export interface CreateFileMetadataInput {
    originalName: string;
    storedName: string;
    mimeType: string;
    extension: string;
    sizeBytes: number;
    s3Key: string;
    tags?: string[];
    description?: string;
}

export interface FileStorageRecord {
    id: string;
    originalName: string;
    mimeType: string;
    sizeBytes: number;
    s3Key: string;
}

export interface FileDownload {
    url: string;
    expiresAt: string;
}

export function toPublicFile(
    file: {
        _id: unknown;
        originalName:
        IStoredFile["originalName"];
        mimeType:
        IStoredFile["mimeType"];
        extension:
        IStoredFile["extension"];
        sizeBytes:
        IStoredFile["sizeBytes"];
        tags:
        IStoredFile["tags"];
        description:
        IStoredFile["description"];
        createdAt:
        IStoredFile["createdAt"];
        updatedAt:
        IStoredFile["updatedAt"];
    },
): PublicFile {
    return {
        id: String(file._id),
        originalName:
            file.originalName,
        mimeType:
            file.mimeType,
        extension:
            file.extension,
        sizeBytes:
            file.sizeBytes,
        tags:
            file.tags,
        description:
            file.description,
        createdAt:
            file.createdAt,
        updatedAt:
            file.updatedAt,
    };
}

export function toFileStorageRecord(
    file: {
        _id: unknown;
        originalName:
        IStoredFile["originalName"];
        mimeType:
        IStoredFile["mimeType"];
        sizeBytes:
        IStoredFile["sizeBytes"];
        s3Key:
        IStoredFile["s3Key"];
    },
): FileStorageRecord {
    return {
        id: String(file._id),
        originalName:
            file.originalName,
        mimeType:
            file.mimeType,
        sizeBytes:
            file.sizeBytes,
        s3Key:
            file.s3Key,
    };
}