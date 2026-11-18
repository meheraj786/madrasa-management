import type { Request, Response } from "express";
import { createCrudController } from "../../common/crud";
import { createTimetableBatch, timetableService } from "./routine.service";
import {
  timetableBatchCreateSchema,
  timetableCreateSchema,
  timetableUpdateSchema,
} from "./routine.validation";

export const timetableController = createCrudController(
  timetableService,
  timetableCreateSchema,
  timetableUpdateSchema,
);

export const timetableBatchController = async (
  req: Request,
  res: Response,
) => {
  const input = timetableBatchCreateSchema.parse(req.body);
  const data = await createTimetableBatch(input);
  res.status(201).json({ success: true, data });
};
