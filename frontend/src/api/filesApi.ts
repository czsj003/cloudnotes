import type {
    AxiosProgressEvent,
} from "axios";

import type {
    ApiSuccessResponse,
} from "../types/auth";
import type {
    FileDownload,
    FileListData,
    FileListQuery,
    UpdateFileMetadataPayload,
    UploadFilePayload,
    VaultFile,
} from "../types/file";
import { showToast } from "../utils/toast";
import { api } from "./axios";

export async function getFilesRequest(
    query: FileListQuery,
    signal?: AbortSignal,
): Promise<FileListData> {
    const response = await api.get<
        ApiSuccessResponse<FileListData>
    >("/files", {
        params: query,
        signal,
    });

    return response.data.data;
}

export async function getFileRequest(
    fileId: string,
    signal?: AbortSignal,
): Promise<VaultFile> {
    const response = await api.get<
        ApiSuccessResponse<{
            file: VaultFile;
        }>
    >(`/files/${fileId}`, {
        signal,
    });

    return response.data.data.file;
}

export async function uploadFileRequest(
    payload: UploadFilePayload,
    onProgress?: (progress: number) => void,
): Promise<VaultFile> {
    const formData = new FormData();

    formData.append(
        "file",
        payload.file,
    );

    if (payload.tags.length > 0) {
        formData.append(
            "tags",
            payload.tags.join(", "),
        );
    }

    if (payload.description) {
        formData.append(
            "description",
            payload.description,
        );
    }

    const response = await api.post<
        ApiSuccessResponse<{
            file: VaultFile;
        }>
    >(
        "/files",
        formData,
        {
            timeout: 60_000,
            onUploadProgress: (
                event: AxiosProgressEvent,
            ) => {
                if (
                    !event.total ||
                    !onProgress
                ) {
                    return;
                }

                const progress = Math.round(
                    (
                        event.loaded /
                        event.total
                    ) * 100,
                );

                onProgress(progress);
            },
        },
    );

    showToast({
        message: "File uploaded successfully.",
    });

    return response.data.data.file;
}

export async function updateFileRequest(
    fileId: string,
    payload: UpdateFileMetadataPayload,
): Promise<VaultFile> {
    const response = await api.patch<
        ApiSuccessResponse<{
            file: VaultFile;
        }>
    >(
        `/files/${fileId}`,
        payload,
    );

    showToast({
        message: "File metadata saved.",
    });

    return response.data.data.file;
}

export async function getFileDownloadRequest(
    fileId: string,
): Promise<FileDownload> {
    const response = await api.get<
        ApiSuccessResponse<{
            download: FileDownload;
        }>
    >(`/files/${fileId}/download`);

    showToast({
        message: "Your download is ready.",
        variant: "info",
    });

    return response.data.data.download;
}

export async function deleteFileRequest(
    fileId: string,
): Promise<void> {
    await api.delete(
        `/files/${fileId}`,
    );

    showToast({
        message: "File deleted successfully.",
        variant: "info",
    });
}
