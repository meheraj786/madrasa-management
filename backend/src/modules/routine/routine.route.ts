import { Router } from "express";
import { mountCrudRoutes } from "../../common/crud.js";
import {
  timetableBatchController,
  timetableController,
} from "./routine.controller.js";

const router = Router();
router.post("/batch", timetableBatchController);
mountCrudRoutes(router, "/", timetableController);

export default router;
