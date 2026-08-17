import cors from "cors";
import express from "express";
import helmet from "helmet";

import {
    env,
} from "./config/env.js";
import {
    errorHandler,
} from "./middleware/error.middleware.js";
import {
    notFoundHandler,
} from "./middleware/notFound.middleware.js";
import authRouter from "./routes/auth.routes.js";
import dashboardRouter from "./routes/dashboard.routes.js";
import fileRouter from "./routes/file.routes.js";
import healthRouter from "./routes/health.routes.js";
import noteRouter from "./routes/note.routes.js";

const app = express();

app.disable("x-powered-by");

app.use(helmet());

app.use(
    cors({
        origin: env.CLIENT_URL,
        credentials: true,
    }),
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