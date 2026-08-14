export function formatFileSize(
    sizeBytes: number,
): string {
    if (
        !Number.isFinite(sizeBytes) ||
        sizeBytes < 0
    ) {
        return "Unknown size";
    }

    if (sizeBytes < 1024) {
        return `${sizeBytes} B`;
    }

    const units = [
        "KB",
        "MB",
        "GB",
        "TB",
    ];

    let size =
        sizeBytes / 1024;

    let unitIndex = 0;

    while (
        size >= 1024 &&
        unitIndex <
        units.length - 1
    ) {
        size /= 1024;
        unitIndex += 1;
    }

    const fractionDigits =
        size >= 10 ? 1 : 2;

    return `${size.toFixed(
        fractionDigits,
    )} ${units[unitIndex]}`;
}