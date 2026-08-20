export const MAX_FILE_SIZE_BYTES =
    10 * 1024 * 1024;

export const ALLOWED_FILE_EXTENSIONS = [
    "pdf",
    "jpg",
    "jpeg",
    "png",
    "txt",
    "md",
    "doc",
    "docx",
] as const;

export const FILE_INPUT_ACCEPT =
    ALLOWED_FILE_EXTENSIONS
        .map((extension) => `.${extension}`)
        .join(",");
