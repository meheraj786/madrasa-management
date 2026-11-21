import { Request, Response } from "express";
import { createCrudController } from "../../common/crud.js";
import {
  getSubjectStats,
  listSubjects,
  subjectService,
} from "./subject.service.js";
import {
  subjectCreateSchema,
  subjectListQuerySchema,
  subjectUpdateSchema,
} from "./subject.validation.js";

export const subjectController = createCrudController(
  subjectService,
  subjectCreateSchema,
  subjectUpdateSchema,
);

export const subjectListController = async (req: Request, res: Response) => {
  const result = await listSubjects(subjectListQuerySchema.parse(req.query));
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

export const subjectStatsController = async (_req: Request, res: Response) => {
  res.json({ success: true, data: await getSubjectStats() });
};
