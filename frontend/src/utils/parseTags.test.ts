import {
    describe,
    expect,
    it,
} from "vitest";

import {
    parseTags,
} from "./parseTags";

describe(
    "parseTags",
    () => {
        it(
            "splits comma-separated tags",
            () => {
                expect(
                    parseTags(
                        "project, resume, job",
                    ),
                ).toEqual([
                    "project",
                    "resume",
                    "job",
                ]);
            },
        );

        it(
            "normalizes tags to lowercase",
            () => {
                expect(
                    parseTags(
                        "React, AWS, MongoDB",
                    ),
                ).toEqual([
                    "react",
                    "aws",
                    "mongodb",
                ]);
            },
        );

        it(
            "removes empty tags",
            () => {
                expect(
                    parseTags(
                        "project, , resume,",
                    ),
                ).toEqual([
                    "project",
                    "resume",
                ]);
            },
        );

        it(
            "removes duplicate tags",
            () => {
                expect(
                    parseTags(
                        "aws, AWS, aws",
                    ),
                ).toEqual([
                    "aws",
                ]);
            },
        );

        it(
            "returns an empty array for empty input",
            () => {
                expect(
                    parseTags(""),
                ).toEqual([]);
            },
        );
    },
);