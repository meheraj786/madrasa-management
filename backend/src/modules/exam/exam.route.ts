import { Router } from "express";
import { mountCrudRoutes } from "../../common/crud.js";
import {
  examController,
  examResultController,
  examScheduleController,
} from "./exam.controller.js";

const router = Router();
mountCrudRoutes(router, "/schedules", examScheduleController);
mountCrudRoutes(router, "/results", examResultController);
mountCrudRoutes(router, "/", examController);

export default router;
