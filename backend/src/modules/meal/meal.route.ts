import { Router } from "express";
import {
  mealAttendanceController,
  mealAttendanceListController,
  mealPlanListController,
  mealPlanController,
  mealStatsController,
} from "./meal.controller";

const router = Router();
router.get("/stats", mealStatsController);
router.get("/plans", mealPlanListController);
router.get("/plans/:id", mealPlanController.get);
router.post("/plans", mealPlanController.create);
router.patch("/plans/:id", mealPlanController.update);
router.delete("/plans/:id", mealPlanController.remove);
router.get("/attendance", mealAttendanceListController);
router.get("/attendance/:id", mealAttendanceController.get);
router.post("/attendance", mealAttendanceController.create);
router.patch("/attendance/:id", mealAttendanceController.update);
router.delete("/attendance/:id", mealAttendanceController.remove);

export default router;
