import { Request, Response } from "express";
import { createCrudController } from "../../common/crud.js";
import {
  getDailyMealAttendance,
  listMealAttendance,
  mealAttendanceService,
  saveDailyMealAttendance,
} from "./meal.service.js";
import {
  dailyMealAttendanceQuerySchema,
  dailyMealAttendanceSaveSchema,
  mealAttendanceCreateSchema,
  mealAttendanceListQuerySchema,
  mealAttendanceUpdateSchema,
} from "./meal.validation.js";

export const mealAttendanceController = createCrudController(
  mealAttendanceService,
  mealAttendanceCreateSchema,
  mealAttendanceUpdateSchema,
);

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

export const dailyMealAttendanceController = async (
  req: Request,
  res: Response,
) => {
  const { date, classId } = dailyMealAttendanceQuerySchema.parse(req.query);
  res.json({
    success: true,
    data: await getDailyMealAttendance(date, classId),
  });
};

export const saveDailyMealAttendanceController = async (
  req: Request,
  res: Response,
) => {
  const input = dailyMealAttendanceSaveSchema.parse(req.body);
  res
    .status(200)
    .json({ success: true, data: await saveDailyMealAttendance(input) });
};
