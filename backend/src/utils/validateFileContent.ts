import {
    FILE_MIME_TYPES_BY_EXTENSION,
} from "../constants/fileUpload.js";
import { ApiError } from "./ApiError.js";

function startsWithBytes(
    buffer: Buffer,
    expected: readonly number[],
): boolean {
    return buffer.length >= expected.length &&
        expected.every((byte, index) =>
            buffer[index] === byte,
        );
}

function containsText(
    buffer: Buffer,
    value: string,
): boolean {
    return buffer.indexOf(Buffer.from(value)) !== -1;
}

function isTextFile(buffer: Buffer): boolean {
    if (buffer.includes(0)) {
        return false;
    }

    try {
        new TextDecoder("utf-8", {
            fatal: true,
        }).decode(buffer);
        return true;
    } catch {
        return false;
    }
}

function hasExpectedSignature(
    extension: string,
    buffer: Buffer,
): boolean {
    switch (extension) {
        case "pdf":
            return buffer
                .subarray(0, Math.min(buffer.length, 1024))
                .toString("latin1")
                .includes("%PDF-");
        case "jpg":
        case "jpeg":
            return startsWithBytes(buffer, [0xff, 0xd8, 0xff]);
        case "png":
            return startsWithBytes(buffer, [
                0x89, 0x50, 0x4e, 0x47,
                0x0d, 0x0a, 0x1a, 0x0a,
            ]);
        case "doc":
            return startsWithBytes(buffer, [
                0xd0, 0xcf, 0x11, 0xe0,
                0xa1, 0xb1, 0x1a, 0xe1,
            ]);
        case "docx":
            return startsWithBytes(buffer, [0x50, 0x4b, 0x03, 0x04]) &&
                containsText(buffer, "[Content_Types].xml") &&
                containsText(buffer, "word/");
        case "txt":
        case "md":
            return isTextFile(buffer);
        default:
            return false;
    }
}

export function validateFileContent(
    file: Express.Multer.File,
    extension: string,
): void {
    const allowedMimeTypes =
        FILE_MIME_TYPES_BY_EXTENSION[extension];

    if (!allowedMimeTypes?.includes(file.mimetype)) {
        throw new ApiError(
            415,
            "The file extension does not match its content type",
        );
    }

    if (!hasExpectedSignature(extension, file.buffer)) {
        throw new ApiError(
            415,
            "The uploaded file content does not match its declared file type",
        );
    }
}
