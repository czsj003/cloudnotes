import path from "node:path";
import { randomUUID } from "node:crypto";

import {
    ALLOWED_FILE_EXTENSIONS,
} from "../constants/fileUpload.js";
import { ApiError } from "./ApiError.js";

interface GeneratedFileKey {
    originalName: string;
    storedName: string;
    extension: string;
    s3Key: string;
}

function sanitizeFileName(
    fileName: string,
): string {
    const baseName = path.basename(
        fileName.replaceAll("\\", "/"),
    );

    const normalizedName = baseName
        .normalize("NFKC")
        .replace(
            /[\u0000-\u001f\u007f]/g,
            "",
        )
        .replace(
            /[^a-zA-Z0-9._ -]/g,
            "-",
        )
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-")
        .replace(/^\.+/, "")
        .slice(0, 180);

    if (!normalizedName) {
        return "file";
    }

    return normalizedName;
}

function getFileExtension(
    fileName: string,
): string {
    const extension = path
        .extname(fileName)
        .slice(1)
        .trim()
        .toLowerCase();

    if (
        !extension ||
        !ALLOWED_FILE_EXTENSIONS.has(
            extension,
        )
    ) {
        throw new ApiError(
            415,
            "Unsupported file extension",
        );
    }

    return extension;
}

export function generateFileKey(
    userId: string,
    uploadedName: string,
): GeneratedFileKey {
    const originalName =
        sanitizeFileName(uploadedName);

    const extension =
        getFileExtension(originalName);

    const nameWithoutExtension =
        path.basename(
            originalName,
            `.${extension}`,
        );

    const safeName =
        nameWithoutExtension
            .slice(0, 100) ||
        "file";

    const storedName =
        `${randomUUID()}-${safeName}.${extension}`;

    const now = new Date();

    const year = String(
        now.getUTCFullYear(),
    );

    const month = String(
        now.getUTCMonth() + 1,
    ).padStart(2, "0");

    const s3Key = [
        "users",
        userId,
        "files",
        year,
        month,
        storedName,
    ].join("/");

    return {
        originalName,
        storedName,
        extension,
        s3Key,
    };
}