import cors from "cors";
import express from "express";
import helmet from "helmet";

import {
    corsOptions,
} from "./config/cors.js";
import { env } from "./config/env.js";
import {
    errorHandler,
} from "./middleware/error.middleware.js";
import {
    notFoundHandler,
} from "./middleware/notFound.middleware.js";
import {
    apiRateLimiter,
} from "./middleware/rateLimit.middleware.js";
import authRouter from "./routes/auth.routes.js";
import dashboardRouter from "./routes/dashboard.routes.js";
import fileRouter from "./routes/file.routes.js";
import healthRouter from "./routes/health.routes.js";
import noteRouter from "./routes/note.routes.js";

const app = express();

app.disable("x-powered-by");

if (env.TRUST_PROXY_HOPS > 0) {
    app.set(
        "trust proxy",
        env.TRUST_PROXY_HOPS,
    );
}

app.use(helmet());

app.use(
    cors(corsOptions),
);

app.use(
    express.json({
        limit: "1mb",
    }),
);

app.use(
    express.urlencoded({
        extended: true,
        limit: "1mb",
    }),
);

app.use(
    "/api/health",
    healthRouter,
);

app.use(
    "/api",
    apiRateLimiter,
);

app.use(
    "/api/auth",
    authRouter,
);

app.use(
    "/api/dashboard",
    dashboardRouter,
);

app.use(
    "/api/notes",
    noteRouter,
);

app.use(
    "/api/files",
    fileRouter,
);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
