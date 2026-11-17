import { Router } from "express";
import { mountCrudRoutes } from "../../common/crud";
import {
  examController,
  examResultController,
  examScheduleController,
} from "./exam.controller";

const router = Router();
mountCrudRoutes(router, "/schedules", examScheduleController);
mountCrudRoutes(router, "/results", examResultController);
mountCrudRoutes(router, "/", examController);

export default router;
