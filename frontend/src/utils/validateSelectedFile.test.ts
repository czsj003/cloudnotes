import {
    describe,
    expect,
    it,
} from "vitest";

import {
    MAX_FILE_SIZE_BYTES,
} from "../constants/fileUpload";
import {
    validateSelectedFile,
} from "./validateSelectedFile";

function createFile(
    name: string,
    size: number,
    type = "application/octet-stream",
): File {
    return new File(
        [
            new Uint8Array(
                size,
            ),
        ],
        name,
        {
            type,
        },
    );
}

describe(
    "validateSelectedFile",
    () => {
        it(
            "accepts supported files",
            () => {
                const file =
                    createFile(
                        "resume.pdf",
                        1024,
                        "application/pdf",
                    );

                expect(
                    validateSelectedFile(
                        file,
                    ),
                ).toBeNull();
            },
        );

        it(
            "accepts uppercase extensions",
            () => {
                const file =
                    createFile(
                        "certificate.PNG",
                        1024,
                        "image/png",
                    );

                expect(
                    validateSelectedFile(
                        file,
                    ),
                ).toBeNull();
            },
        );

        it(
            "rejects empty files",
            () => {
                const file =
                    createFile(
                        "empty.txt",
                        0,
                        "text/plain",
                    );

                expect(
                    validateSelectedFile(
                        file,
                    ),
                ).toBe(
                    "File cannot be empty",
                );
            },
        );

        it(
            "rejects files larger than 10 MB",
            () => {
                const file =
                    createFile(
                        "large.pdf",
                        MAX_FILE_SIZE_BYTES +
                        1,
                        "application/pdf",
                    );

                expect(
                    validateSelectedFile(
                        file,
                    ),
                ).toBe(
                    "File cannot exceed 10 MB",
                );
            },
        );

        it(
            "rejects unsupported extensions",
            () => {
                const file =
                    createFile(
                        "archive.zip",
                        1024,
                        "application/zip",
                    );

                expect(
                    validateSelectedFile(
                        file,
                    ),
                ).toBe(
                    "Unsupported file extension",
                );
            },
        );

        it(
            "rejects files without extensions",
            () => {
                const file =
                    createFile(
                        "README",
                        1024,
                    );

                expect(
                    validateSelectedFile(
                        file,
                    ),
                ).toBe(
                    "Unsupported file extension",
                );
            },
        );
    },
);