export function truncateText(
    value: string,
    maximumLength = 150,
): string {
    const normalized = value.trim();

    if (!normalized) {
        return "No content";
    }

    if (normalized.length <= maximumLength) {
        return normalized;
    }

    return `${normalized.slice(0, maximumLength).trim()}…`;
}