import { Router } from "express";
import { mountCrudRoutes } from "../../common/crud";
import {
  mealAttendanceController,
  mealPlanController,
} from "./meal.controller";

const router = Router();
mountCrudRoutes(router, "/plans", mealPlanController);
mountCrudRoutes(router, "/attendance", mealAttendanceController);

export default router;
