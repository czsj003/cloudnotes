export function parseTags(value: string): string[] {
    const tags = value
        .split(",")
        .map((tag) => tag.trim().toLowerCase())
        .filter((tag) => tag.length > 0);

    return [...new Set(tags)];
}