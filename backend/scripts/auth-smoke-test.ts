import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import { once } from "node:events";

import jwt from "jsonwebtoken";

import app from "../src/app.js";
import {
    connectToDatabase,
    disconnectFromDatabase,
} from "../src/config/database.js";
import { env } from "../src/config/env.js";
import { User } from "../src/models/User.js";

interface ApiResponse {
    success: boolean;
    message: string;
    data?: {
        token?: string;
        user?: {
            id: string;
            email: string;
            storageLimitBytes?: number;
            password?: string;
            passwordHash?: string;
        };
        database?: string;
    };
}

async function request(
    baseUrl: string,
    path: string,
    options: RequestInit = {},
): Promise<{ status: number; body: ApiResponse }> {
    const response = await fetch(`${baseUrl}${path}`, options);
    const body = (await response.json()) as ApiResponse;

    return { status: response.status, body };
}

const email = `codex-day3-${Date.now()}@example.com`;
const password = "CloudNotes123";
let server: ReturnType<typeof app.listen> | undefined;

try {
    await connectToDatabase();

    server = app.listen(0);
    await once(server, "listening");

    const address = server.address() as AddressInfo;
    const baseUrl = `http://127.0.0.1:${address.port}/api`;
    const jsonHeaders = { "Content-Type": "application/json" };

    const allowedPreflight = await fetch(
        `${baseUrl}/auth/login`,
        {
            method: "OPTIONS",
            headers: {
                Origin: "http://localhost:5174",
                "Access-Control-Request-Method": "POST",
                "Access-Control-Request-Headers": "content-type",
            },
        },
    );

    assert.equal(allowedPreflight.status, 204);
    assert.equal(
        allowedPreflight.headers.get(
            "access-control-allow-origin",
        ),
        "http://localhost:5174",
    );

    const blockedPreflight = await fetch(
        `${baseUrl}/auth/login`,
        {
            method: "OPTIONS",
            headers: {
                Origin: "https://evil.example",
                "Access-Control-Request-Method": "POST",
            },
        },
    );

    assert.equal(
        blockedPreflight.headers.get(
            "access-control-allow-origin",
        ),
        null,
    );

    const health = await request(baseUrl, "/health");
    assert.equal(health.status, 200);
    assert.equal(health.body.data?.database, "connected");

    const invalidRegistration = await request(
        baseUrl,
        "/auth/register",
        {
            method: "POST",
            headers: jsonHeaders,
            body: JSON.stringify({
                name: "A",
                email: "bad-email",
                password: "short",
                confirmPassword: "different",
            }),
        },
    );
    assert.equal(invalidRegistration.status, 422);

    const registration = await request(baseUrl, "/auth/register", {
        method: "POST",
        headers: jsonHeaders,
        body: JSON.stringify({
            name: "Codex Test User",
            email,
            password,
            confirmPassword: password,
        }),
    });
    assert.equal(registration.status, 201);
    assert.ok(registration.body.data?.token);
    assert.equal(
        registration.body.data?.user?.storageLimitBytes,
        500 * 1024 * 1024,
    );
    assert.equal(registration.body.data?.user?.password, undefined);
    assert.equal(registration.body.data?.user?.passwordHash, undefined);

    const storedUser = await User.findOne({ email }).select(
        "+passwordHash",
    );
    assert.ok(storedUser);
    assert.notEqual(storedUser.passwordHash, password);
    assert.match(storedUser.passwordHash, /^\$2[aby]\$/);

    const duplicateRegistration = await request(
        baseUrl,
        "/auth/register",
        {
            method: "POST",
            headers: jsonHeaders,
            body: JSON.stringify({
                name: "Duplicate User",
                email: email.toUpperCase(),
                password,
                confirmPassword: password,
            }),
        },
    );
    assert.equal(duplicateRegistration.status, 409);

    const login = await request(baseUrl, "/auth/login", {
        method: "POST",
        headers: jsonHeaders,
        body: JSON.stringify({
            email: email.toUpperCase(),
            password,
        }),
    });
    assert.equal(login.status, 200);
    const token = login.body.data?.token;
    assert.ok(token);

    const wrongPassword = await request(baseUrl, "/auth/login", {
        method: "POST",
        headers: jsonHeaders,
        body: JSON.stringify({
            email,
            password: "WrongPassword123",
        }),
    });
    assert.equal(wrongPassword.status, 401);
    assert.equal(wrongPassword.body.message, "Invalid email or password");

    const unknownEmail = await request(baseUrl, "/auth/login", {
        method: "POST",
        headers: jsonHeaders,
        body: JSON.stringify({
            email: `missing-${email}`,
            password,
        }),
    });
    assert.equal(unknownEmail.status, 401);
    assert.equal(unknownEmail.body.message, "Invalid email or password");

    const missingToken = await request(baseUrl, "/auth/me");
    assert.equal(missingToken.status, 401);

    const invalidToken = await request(baseUrl, "/auth/me", {
        headers: { Authorization: "Bearer invalid-token" },
    });
    assert.equal(invalidToken.status, 401);

    const expiredToken = jwt.sign({}, env.JWT_SECRET, {
        subject: storedUser.id,
        expiresIn: -1,
        issuer: "cloud-notes-api",
        audience: "cloud-notes-client",
    });
    const expired = await request(baseUrl, "/auth/me", {
        headers: { Authorization: `Bearer ${expiredToken}` },
    });
    assert.equal(expired.status, 401);
    assert.equal(expired.body.message, "Access token has expired");

    const currentUser = await request(baseUrl, "/auth/me", {
        headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(currentUser.status, 200);
    assert.equal(currentUser.body.data?.user?.email, email);
    assert.equal(currentUser.body.data?.user?.passwordHash, undefined);

    await User.deleteOne({ email });
    const deletedUserToken = await request(baseUrl, "/auth/me", {
        headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(deletedUserToken.status, 401);
    assert.equal(
        deletedUserToken.body.message,
        "The user for this token no longer exists",
    );

    console.log("Auth smoke test passed");
} finally {
    await User.deleteOne({ email });

    if (server) {
        await new Promise<void>((resolve, reject) => {
            server?.close((error) => {
                if (error) {
                    reject(error);
                    return;
                }

                resolve();
            });
        });
    }

    await disconnectFromDatabase();
}
