import { Request, Response } from "express";
import { createCrudController } from "../../common/crud";
import {
  classService,
  classSubjectService,
  getClassStats,
  listClasses,
} from "./class.service";
import {
  classCreateSchema,
  classListQuerySchema,
  classSubjectCreateSchema,
  classSubjectUpdateSchema,
  classUpdateSchema,
} from "./class.validation";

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

export const classStatsController = async (_req: Request, res: Response) => {
  res.json({ success: true, data: await getClassStats() });
};
