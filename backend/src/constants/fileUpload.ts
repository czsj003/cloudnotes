export const ALLOWED_FILE_MIME_TYPES =
    new Set([
        "application/pdf",

        "image/jpeg",
        "image/png",

        "text/plain",
        "text/markdown",

        "application/msword",

        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ]);

export const ALLOWED_FILE_EXTENSIONS =
    new Set([
        "pdf",
        "jpg",
        "jpeg",
        "png",
        "txt",
        "md",
        "doc",
        "docx",
    ]);

export const FILE_MIME_TYPES_BY_EXTENSION:
    Readonly<Record<string, readonly string[]>> = {
        pdf: ["application/pdf"],
        jpg: ["image/jpeg"],
        jpeg: ["image/jpeg"],
        png: ["image/png"],
        txt: ["text/plain"],
        md: ["text/markdown", "text/plain"],
        doc: ["application/msword"],
        docx: [
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        ],
    };
