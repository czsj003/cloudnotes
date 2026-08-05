export function normalizeTags(
    tags: string[],
): string[] {
    const normalizedTags = tags
        .map((tag) => tag.trim().toLowerCase())
        .filter((tag) => tag.length > 0);

    return [...new Set(normalizedTags)];
}