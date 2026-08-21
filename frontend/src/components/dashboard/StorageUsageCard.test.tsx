import {
    render,
    screen,
} from "@testing-library/react";
import {
    describe,
    expect,
    it,
} from "vitest";

import {
    StorageUsageCard,
} from "./StorageUsageCard";

describe(
    "StorageUsageCard",
    () => {
        it(
            "renders storage values",
            () => {
                render(
                    <StorageUsageCard
                        summary={{
                            notesCount: 4,
                            filesCount: 2,
                            storageUsedBytes:
                                25 *
                                1024 *
                                1024,
                            storageLimitBytes:
                                100 *
                                1024 *
                                1024,
                            storageRemainingBytes:
                                75 *
                                1024 *
                                1024,
                            storageUsagePercentage:
                                25,
                        }}
                    />,
                );

                expect(
                    screen.getByRole(
                        "heading",
                        {
                            name:
                                "Storage usage",
                        },
                    ),
                ).toBeInTheDocument();

                expect(
                    screen.getByText(
                        "25.0 MB used",
                    ),
                ).toBeInTheDocument();

                expect(
                    screen.getByText(
                        "75.0 MB available",
                    ),
                ).toBeInTheDocument();

                expect(
                    screen.getByText(
                        "100.0 MB total",
                    ),
                ).toBeInTheDocument();
            },
        );

        it(
            "renders accessible progress information",
            () => {
                render(
                    <StorageUsageCard
                        summary={{
                            notesCount: 0,
                            filesCount: 0,
                            storageUsedBytes:
                                80,
                            storageLimitBytes:
                                100,
                            storageRemainingBytes:
                                20,
                            storageUsagePercentage:
                                80,
                        }}
                    />,
                );

                const progress =
                    screen.getByRole(
                        "progressbar",
                        {
                            name:
                                "Storage used",
                        },
                    );

                expect(
                    progress,
                ).toHaveAttribute(
                    "aria-valuemin",
                    "0",
                );

                expect(
                    progress,
                ).toHaveAttribute(
                    "aria-valuemax",
                    "100",
                );

                expect(
                    progress,
                ).toHaveAttribute(
                    "aria-valuenow",
                    "80",
                );
            },
        );

        it(
            "renders warning feedback at 80 percent",
            () => {
                render(
                    <StorageUsageCard
                        summary={{
                            notesCount: 0,
                            filesCount: 0,
                            storageUsedBytes:
                                80,
                            storageLimitBytes:
                                100,
                            storageRemainingBytes:
                                20,
                            storageUsagePercentage:
                                80,
                        }}
                    />,
                );

                expect(
                    screen.getByRole(
                        "status",
                    ),
                ).toHaveTextContent(
                    "more than 80%",
                );
            },
        );

        it(
            "renders alert feedback when storage is full",
            () => {
                render(
                    <StorageUsageCard
                        summary={{
                            notesCount: 0,
                            filesCount: 0,
                            storageUsedBytes:
                                100,
                            storageLimitBytes:
                                100,
                            storageRemainingBytes:
                                0,
                            storageUsagePercentage:
                                100,
                        }}
                    />,
                );

                expect(
                    screen.getByRole(
                        "alert",
                    ),
                ).toHaveTextContent(
                    "storage is full",
                );
            },
        );
    },
);