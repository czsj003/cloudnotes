function removeUnsafeCharacters(
    fileName: string,
): string {
    return fileName
        .replace(
            /[\r\n\u0000-\u001f\u007f]/g,
            "",
        )
        .replace(
            /["\\]/g,
            "_",
        )
        .trim();
}

function encodeRfc5987Value(
    value: string,
): string {
    return encodeURIComponent(
        value,
    ).replace(
        /['()*]/g,
        (character) =>
            `%${character
                .charCodeAt(0)
                .toString(16)
                .toUpperCase()}`,
    );
}

export function createDownloadDisposition(
    fileName: string,
): string {
    const fallback =
        removeUnsafeCharacters(
            fileName,
        )
            .replace(
                /[^\x20-\x7E]/g,
                "_",
            )
            .slice(0, 180) ||
        "download";

    const encoded =
        encodeRfc5987Value(
            fileName,
        );

    return [
        `attachment; filename="${fallback}"`,
        `filename*=UTF-8''${encoded}`,
    ].join("; ");
}