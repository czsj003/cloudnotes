import {
    describe,
    expect,
    it,
} from "vitest";

import {
    getStorageUsageStatus,
} from "./getStorageUsageStatus";

describe(
    "getStorageUsageStatus",
    () => {
        it(
            "returns normal below 80 percent",
            () => {
                expect(
                    getStorageUsageStatus(
                        79.99,
                    ),
                ).toEqual({
                    level: "normal",
                    message: null,
                });
            },
        );

        it(
            "returns warning at 80 percent",
            () => {
                const result =
                    getStorageUsageStatus(
                        80,
                    );

                expect(
                    result.level,
                ).toBe("warning");

                expect(
                    result.message,
                ).toContain("80%");
            },
        );

        it(
            "returns critical at 95 percent",
            () => {
                const result =
                    getStorageUsageStatus(
                        95,
                    );

                expect(
                    result.level,
                ).toBe("critical");

                expect(
                    result.message,
                ).toContain(
                    "almost full",
                );
            },
        );

        it(
            "returns full at 100 percent",
            () => {
                const result =
                    getStorageUsageStatus(
                        100,
                    );

                expect(
                    result.level,
                ).toBe("full");

                expect(
                    result.message,
                ).toContain(
                    "storage is full",
                );
            },
        );

        it(
            "returns full above 100 percent",
            () => {
                expect(
                    getStorageUsageStatus(
                        120,
                    ).level,
                ).toBe("full");
            },
        );
    },
);