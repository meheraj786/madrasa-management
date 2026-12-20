import { Router } from "express";
import { activityLogListController } from "./activity-log.controller.js";

const router = Router();

router.get("/", activityLogListController);

export default router;
