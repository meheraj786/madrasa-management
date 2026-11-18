import { Router } from "express";
import { mountCrudRoutes } from "../../common/crud";
import {
  timetableBatchController,
  timetableController,
} from "./routine.controller";

const router = Router();
router.post("/batch", timetableBatchController);
mountCrudRoutes(router, "/", timetableController);

export default router;
