import {
    ALLOWED_FILE_EXTENSIONS,
    MAX_FILE_SIZE_BYTES,
} from "../constants/fileUpload";

function getExtension(fileName: string): string {
    const lastDot = fileName.lastIndexOf(".");

    if (lastDot < 0 || lastDot === fileName.length - 1) {
        return "";
    }

    return fileName.slice(lastDot + 1).toLowerCase();
}

export function validateSelectedFile(
    file: File,
): string | null {
    if (file.size === 0) {
        return "File cannot be empty";
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
        return "File cannot exceed 10 MB";
    }

    const extension = getExtension(file.name);
    const isAllowed = ALLOWED_FILE_EXTENSIONS.some(
        (allowedExtension) => allowedExtension === extension,
    );

    return isAllowed
        ? null
        : "Unsupported file extension";
}
