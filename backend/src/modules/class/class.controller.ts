import type { Request, Response } from "express";
import { createCrudController } from "../../common/crud.js";
import {
  createClassSubjectBatch,
  classService,
  classSubjectService,
  getClassStats,
  listClassSubjects,
  listClasses,
} from "./class.service.js";
import {
  classCreateSchema,
  classListQuerySchema,
  classSubjectBatchCreateSchema,
  classSubjectCreateSchema,
  classSubjectListQuerySchema,
  classSubjectUpdateSchema,
  classUpdateSchema,
} from "./class.validation.js";

export const classController = createCrudController(
  classService,
  classCreateSchema,
  classUpdateSchema,
);
export const classSubjectController = createCrudController(
  classSubjectService,
  classSubjectCreateSchema,
  classSubjectUpdateSchema,
);

export const classListController = async (req: Request, res: Response) => {
  const result = await listClasses(classListQuerySchema.parse(req.query));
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

export const classSubjectListController = async (
  req: Request,
  res: Response,
) => {
  const result = await listClassSubjects(
    classSubjectListQuerySchema.parse(req.query),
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

export const classSubjectBatchCreateController = async (
  req: Request,
  res: Response,
) => {
  const input = classSubjectBatchCreateSchema.parse(req.body);
  const data = await createClassSubjectBatch(input);
  res.status(201).json({ success: true, data });
};

export const classStatsController = async (_req: Request, res: Response) => {
  res.json({ success: true, data: await getClassStats() });
};
