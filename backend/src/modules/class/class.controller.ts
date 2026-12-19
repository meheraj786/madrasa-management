import type { Request, Response } from "express";
import { z } from "zod";
import { createCrudController } from "../../common/crud.js";
import {
  createClassSubjectBatch,
  classService,
  classSubjectService,
  enrollStudentInClass,
  getClassDetail,
  getClassStats,
  listClassSubjects,
  listClasses,
  removeStudentEnrollment,
  updateStudentEnrollment,
} from "./class.service.js";
import {
  classCreateSchema,
  classEnrollmentCreateSchema,
  classEnrollmentUpdateSchema,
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

export const classDetailController = async (req: Request, res: Response) => {
  const id = z.uuid().parse(req.params["id"]);
  res.json({ success: true, data: await getClassDetail(id) });
};

export const classEnrollmentController = async (
  req: Request,
  res: Response,
) => {
  const classId = z.uuid().parse(req.params["id"]);
  const input = classEnrollmentCreateSchema.parse(req.body);
  const data = await enrollStudentInClass(classId, input);
  res.status(201).json({ success: true, data });
};

export const classEnrollmentUpdateController = async (
  req: Request,
  res: Response,
) => {
  const classId = z.uuid().parse(req.params["id"]);
  const studentId = z.uuid().parse(req.params["studentId"]);
  const input = classEnrollmentUpdateSchema.parse(req.body);
  const data = await updateStudentEnrollment(classId, studentId, input);
  res.json({ success: true, data });
};

export const classEnrollmentDeleteController = async (
  req: Request,
  res: Response,
) => {
  const classId = z.uuid().parse(req.params["id"]);
  const studentId = z.uuid().parse(req.params["studentId"]);
  await removeStudentEnrollment(classId, studentId);
  res.status(204).end();
};
