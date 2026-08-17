import {
    Router,
} from "express";

import {
    getDashboardController,
} from "../controllers/dashboard.controller.js";
import {
    requireAuth,
} from "../middleware/auth.middleware.js";

const dashboardRouter = Router();

dashboardRouter.use(requireAuth);

dashboardRouter.get(
    "/",
    getDashboardController,
);

export default dashboardRouter;