import { Request, Response } from "express";
import { z } from "zod";
import { createCrudController } from "../../common/crud.js";
import {
  addImdadStudent,
  imdadMonthlyRecordService,
  listImdadStudents,
  removeImdadStudent,
  updateImdadStudent,
} from "./imdad.service.js";
import {
  imdadMonthlyRecordCreateSchema,
  imdadMonthlyRecordUpdateSchema,
  imdadStudentCreateSchema,
  imdadStudentUpdateSchema,
} from "./imdad.validation.js";

export const imdadMonthlyRecordController = createCrudController(
  imdadMonthlyRecordService,
  imdadMonthlyRecordCreateSchema,
  imdadMonthlyRecordUpdateSchema,
);

const getStudentId = (req: Request) =>
  z.uuid().parse(req.params["studentId"]);

export const imdadStudentListController = async (
  _req: Request,
  res: Response,
) => {
  res.json({ success: true, data: await listImdadStudents() });
};

export const imdadStudentCreateController = async (
  req: Request,
  res: Response,
) => {
  const input = imdadStudentCreateSchema.parse(req.body);
  const data = await addImdadStudent(input.studentId, input.monthlyBudget);
  res.status(201).json({ success: true, data });
};

export const imdadStudentUpdateController = async (
  req: Request,
  res: Response,
) => {
  const input = imdadStudentUpdateSchema.parse(req.body);
  const data = await updateImdadStudent(
    getStudentId(req),
    input.monthlyBudget,
  );
  res.json({ success: true, data });
};

export const imdadStudentDeleteController = async (
  req: Request,
  res: Response,
) => {
  await removeImdadStudent(getStudentId(req));
  res.status(204).end();
};
