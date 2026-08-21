import {
    describe,
    expect,
    it,
} from "vitest";

import {
    truncateText,
} from "./truncateText";

describe(
    "truncateText",
    () => {
        it(
            "returns short text unchanged",
            () => {
                expect(
                    truncateText(
                        "Cloud Notes",
                        20,
                    ),
                ).toBe(
                    "Cloud Notes",
                );
            },
        );

        it(
            "truncates long text",
            () => {
                expect(
                    truncateText(
                        "Cloud Notes and File Vault",
                        11,
                    ),
                ).toBe(
                    "Cloud Notes…",
                );
            },
        );

        it(
            "trims surrounding whitespace",
            () => {
                expect(
                    truncateText(
                        "  Cloud Notes  ",
                        30,
                    ),
                ).toBe(
                    "Cloud Notes",
                );
            },
        );

        it(
            "returns fallback text for empty content",
            () => {
                expect(
                    truncateText(
                        "   ",
                    ),
                ).toBe(
                    "No content",
                );
            },
        );
    },
);