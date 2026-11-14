import { Request, Response } from "express";
import { createCrudController } from "../../common/crud";
import {
  getMealStats,
  listMealAttendance,
  listMealPlans,
  mealAttendanceService,
  mealPlanService,
} from "./meal.service";
import {
  mealAttendanceCreateSchema,
  mealAttendanceListQuerySchema,
  mealAttendanceUpdateSchema,
  mealPlanListQuerySchema,
  mealPlanCreateSchema,
  mealStatsQuerySchema,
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

export const mealPlanListController = async (req: Request, res: Response) => {
  const result = await listMealPlans(mealPlanListQuerySchema.parse(req.query));
  res.json({
    success: true,
    data: result.data,
    pagination: {
      page: result.page,
      limit: result.limit,
      total: result.total,
      pageCount: Math.ceil(result.total / result.limit),
    },
  });
};

export const mealAttendanceListController = async (
  req: Request,
  res: Response,
) => {
  const result = await listMealAttendance(
    mealAttendanceListQuerySchema.parse(req.query),
  );
  res.json({
    success: true,
    data: result.data,
    pagination: {
      page: result.page,
      limit: result.limit,
      total: result.total,
      pageCount: Math.ceil(result.total / result.limit),
    },
  });
};

export const mealStatsController = async (req: Request, res: Response) => {
  const { date } = mealStatsQuerySchema.parse(req.query);
  res.json({ success: true, data: await getMealStats(date) });
};
