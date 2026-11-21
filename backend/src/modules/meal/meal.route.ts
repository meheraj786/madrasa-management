import { Router } from "express";
import {
  mealAttendanceController,
  mealAttendanceListController,
  dailyMealAttendanceController,
  saveDailyMealAttendanceController,
} from "./meal.controller.js";

const router = Router();
router.get("/attendance/daily", dailyMealAttendanceController);
router.post("/attendance/daily", saveDailyMealAttendanceController);
router.get("/attendance", mealAttendanceListController);
router.get("/attendance/:id", mealAttendanceController.get);
router.post("/attendance", mealAttendanceController.create);
router.patch("/attendance/:id", mealAttendanceController.update);
router.delete("/attendance/:id", mealAttendanceController.remove);

export default router;
