import type {
    CorsOptions,
} from "cors";

import { env } from "./env.js";

function isLocalDevelopmentOrigin(
    origin: string,
): boolean {
    if (env.NODE_ENV !== "development") {
        return false;
    }

    try {
        const url = new URL(origin);

        return (
            url.protocol === "http:" &&
            (
                url.hostname === "localhost" ||
                url.hostname === "127.0.0.1"
            )
        );
    } catch {
        return false;
    }
}

export const corsOptions: CorsOptions = {
    credentials: true,

    origin: (
        origin,
        callback,
    ) => {
        if (
            !origin ||
            origin === env.CLIENT_URL ||
            isLocalDevelopmentOrigin(origin)
        ) {
            callback(null, true);
            return;
        }

        callback(null, false);
    },
};
