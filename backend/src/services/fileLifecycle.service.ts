import {
    deleteFileMetadata,
    getFileStorageRecord,
} from "./file.service.js";
import {
    createPresignedDownloadUrl,
    deleteObject,
} from "./s3.service.js";
import type {
    FileDownload,
} from "../types/file.js";
import {
    createDownloadDisposition,
} from "../utils/contentDisposition.js";

export async function createUserFileDownload(
    userId: string,
    fileId: string,
): Promise<FileDownload> {
    const file =
        await getFileStorageRecord(
            userId,
            fileId,
        );

    const download =
        await createPresignedDownloadUrl({
            key:
                file.s3Key,
            contentType:
                file.mimeType,
            contentDisposition:
                createDownloadDisposition(
                    file.originalName,
                ),
        });

    return download;
}

export async function deleteUserFile(
    userId: string,
    fileId: string,
): Promise<void> {
    const file =
        await getFileStorageRecord(
            userId,
            fileId,
        );

    await deleteObject(
        file.s3Key,
    );

    await deleteFileMetadata(
        userId,
        fileId,
        file.s3Key,
    );
}
