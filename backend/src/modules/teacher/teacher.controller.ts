import { createCrudController } from "../../common/crud.js";
import { teacherService } from "./teacher.service.js";
import { getTeacherStats, listTeachers } from "./teacher.service.js";
import {
  teacherCreateSchema,
  teacherListQuerySchema,
  teacherUpdateSchema,
} from "./teacher.validation.js";
import { Request, Response } from "express";

export const teacherController = createCrudController(
  teacherService,
  teacherCreateSchema,
  teacherUpdateSchema,
);

export const teacherListController = async (req: Request, res: Response) => {
  const query = teacherListQuerySchema.parse(req.query);
  const result = await listTeachers(query);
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

export const teacherStatsController = async (_req: Request, res: Response) => {
  res.json({ success: true, data: await getTeacherStats() });
};
