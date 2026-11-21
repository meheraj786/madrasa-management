import { createCrudController } from "../../common/crud.js";
import { Request, Response } from "express";
import { z } from "zod";
import {
  getStudentProfile,
  getStudentStats,
  listStudents,
  studentService,
} from "./student.service.js";
import {
  studentCreateSchema,
  studentListQuerySchema,
  studentUpdateSchema,
} from "./student.validation.js";

export const studentController = createCrudController(
  studentService,
  studentCreateSchema,
  studentUpdateSchema,
);

export const studentListController = async (req: Request, res: Response) => {
  const query = studentListQuerySchema.parse(req.query);
  const result = await listStudents(query);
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

export const studentStatsController = async (_req: Request, res: Response) => {
  res.json({ success: true, data: await getStudentStats() });
};

export const studentProfileController = async (req: Request, res: Response) => {
  const id = z.uuid().parse(req.params["id"]);
  res.json({ success: true, data: await getStudentProfile(id) });
};
