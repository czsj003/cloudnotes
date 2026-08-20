import type { Server } from "node:http";

import app from "../src/app.js";
import { env } from "../src/config/env.js";
import {
    validateFileContent,
} from "../src/utils/validateFileContent.js";

function assert(
    condition: unknown,
    message: string,
): asserts condition {
    if (!condition) {
        throw new Error(message);
    }
}

async function closeServer(server: Server): Promise<void> {
    await new Promise<void>((resolve, reject) => {
        server.close((error) => {
            if (error) {
                reject(error);
                return;
            }
            resolve();
        });
    });
}

function createTestFile(
    name: string,
    mimetype: string,
    buffer: Buffer,
): Express.Multer.File {
    return {
        fieldname: "file",
        originalname: name,
        encoding: "7bit",
        mimetype,
        size: buffer.length,
        destination: "",
        filename: name,
        path: "",
        buffer,
        stream: undefined as never,
    };
}

function testFileValidation(): void {
    validateFileContent(
        createTestFile(
            "valid.pdf",
            "application/pdf",
            Buffer.from("%PDF-1.7\nTest PDF"),
        ),
        "pdf",
    );

    let fakePdfRejected = false;
    try {
        validateFileContent(
            createTestFile(
                "fake.pdf",
                "application/pdf",
                Buffer.from("This is not a PDF"),
            ),
            "pdf",
        );
    } catch {
        fakePdfRejected = true;
    }
    assert(fakePdfRejected, "A fake PDF should be rejected");

    validateFileContent(
        createTestFile(
            "notes.txt",
            "text/plain",
            Buffer.from("Cloud Notes test", "utf8"),
        ),
        "txt",
    );

    let binaryTextRejected = false;
    try {
        validateFileContent(
            createTestFile(
                "binary.txt",
                "text/plain",
                Buffer.from([0x00, 0x01, 0x02]),
            ),
            "txt",
        );
    } catch {
        binaryTextRejected = true;
    }
    assert(
        binaryTextRejected,
        "Binary content should not pass as text",
    );
}

async function main(): Promise<void> {
    let server: Server | undefined;

    try {
        testFileValidation();
        server = app.listen(0);

        await new Promise<void>((resolve) => {
            server?.once("listening", resolve);
        });

        const address = server.address();
        assert(
            address && typeof address === "object",
            "Test server did not start",
        );

        const baseUrl =
            `http://127.0.0.1:${address.port}/api`;
        const healthResponse = await fetch(`${baseUrl}/health`);

        assert(
            healthResponse.status === 200,
            "Health endpoint should return 200",
        );
        assert(
            healthResponse.headers.has("x-content-type-options"),
            "Helmet security headers should be present",
        );

        let finalResponse: Response | undefined;
        for (
            let count = 0;
            count <= env.AUTH_RATE_LIMIT_MAX_REQUESTS;
            count += 1
        ) {
            finalResponse = await fetch(`${baseUrl}/auth/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    email: "invalid-email",
                    password: "",
                }),
            });
        }

        assert(finalResponse, "Rate-limit response is missing");
        assert(
            finalResponse.status === 429,
            "Authentication limiter should return 429",
        );
        assert(
            finalResponse.headers.has("ratelimit") ||
                finalResponse.headers.has("ratelimit-policy"),
            "Standard RateLimit headers should be present",
        );

        const body = await finalResponse.json() as {
            success: boolean;
            message: string;
        };
        assert(body.success === false, "Response should report failure");
        assert(
            body.message.includes("Too many requests"),
            "Response should contain a useful message",
        );

        console.log("Security smoke test passed");
    } finally {
        if (server) {
            await closeServer(server);
        }
    }
}

main().catch((error: unknown) => {
    console.error("Security smoke test failed:", error);
    process.exitCode = 1;
});
