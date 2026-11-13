import { createCrudController } from "../../common/crud";
import { mealAttendanceService, mealPlanService } from "./meal.service";
import {
  mealAttendanceCreateSchema,
  mealAttendanceUpdateSchema,
  mealPlanCreateSchema,
  mealPlanUpdateSchema,
} from "./meal.validation";

export const mealPlanController = createCrudController(
  mealPlanService,
  mealPlanCreateSchema,
  mealPlanUpdateSchema,
);
export const mealAttendanceController = createCrudController(
  mealAttendanceService,
  mealAttendanceCreateSchema,
  mealAttendanceUpdateSchema,
);
