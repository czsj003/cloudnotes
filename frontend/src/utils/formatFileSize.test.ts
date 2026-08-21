import {
    describe,
    expect,
    it,
} from "vitest";

import {
    formatFileSize,
} from "./formatFileSize";

describe(
    "formatFileSize",
    () => {
        it(
            "formats byte values",
            () => {
                expect(
                    formatFileSize(0),
                ).toBe("0 B");

                expect(
                    formatFileSize(500),
                ).toBe("500 B");
            },
        );

        it(
            "formats kilobytes",
            () => {
                expect(
                    formatFileSize(1024),
                ).toBe("1.00 KB");

                expect(
                    formatFileSize(
                        10 * 1024,
                    ),
                ).toBe("10.0 KB");
            },
        );

        it(
            "formats megabytes",
            () => {
                expect(
                    formatFileSize(
                        1024 * 1024,
                    ),
                ).toBe("1.00 MB");

                expect(
                    formatFileSize(
                        12 * 1024 * 1024,
                    ),
                ).toBe("12.0 MB");
            },
        );

        it(
            "formats gigabytes",
            () => {
                expect(
                    formatFileSize(
                        1024 *
                        1024 *
                        1024,
                    ),
                ).toBe("1.00 GB");
            },
        );

        it(
            "rejects invalid values",
            () => {
                expect(
                    formatFileSize(-1),
                ).toBe("Unknown size");

                expect(
                    formatFileSize(
                        Number.NaN,
                    ),
                ).toBe("Unknown size");

                expect(
                    formatFileSize(
                        Number.POSITIVE_INFINITY,
                    ),
                ).toBe("Unknown size");
            },
        );
    },
);