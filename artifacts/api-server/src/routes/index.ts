import { Router, type IRouter } from "express";
import healthRouter from "./health";
import { projectsRouter } from "./projects";
import { mediaRouter } from "./media";
import { clipsRouter } from "./clips";
import { effectsRouter } from "./effects";
import { aiRouter } from "./ai";
import { exportsRouter } from "./exports";
import { dashboardRouter } from "./dashboard";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/projects", projectsRouter);
router.use("/media", mediaRouter);

// Clips are mounted at root since they have mixed paths (/projects/:id/clips and /clips/:id)
router.use(clipsRouter);

router.use("/effects", effectsRouter);

// AI chat routes are under /projects/:id/ai/...
router.use("/projects", aiRouter);

// Export creation under /projects/:id/exports, status at /exports/:id
router.use(exportsRouter);

router.use("/dashboard", dashboardRouter);

export default router;
