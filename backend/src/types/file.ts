import type { IStoredFile } from "../models/StoredFile.js";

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

export function toPublicFile(
    file: {
        _id: unknown;
        originalName: IStoredFile["originalName"];
        mimeType: IStoredFile["mimeType"];
        extension: IStoredFile["extension"];
        sizeBytes: IStoredFile["sizeBytes"];
        tags: IStoredFile["tags"];
        description: IStoredFile["description"];
        createdAt: IStoredFile["createdAt"];
        updatedAt: IStoredFile["updatedAt"];
    },
): PublicFile {
    return {
        id: String(file._id),
        originalName: file.originalName,
        mimeType: file.mimeType,
        extension: file.extension,
        sizeBytes: file.sizeBytes,
        tags: file.tags,
        description: file.description,
        createdAt: file.createdAt,
        updatedAt: file.updatedAt,
    };
}