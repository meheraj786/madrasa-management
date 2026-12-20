import { Request, Response } from "express";
import { createCrudController } from "../../common/crud.js";
import {
  academicYearCreateSchema,
  academicYearUpdateSchema,
  institutionSettingsUpdateSchema,
} from "./academic-year.validation.js";
import {
  academicYearService,
  getAcademicYearSettings,
  updateAcademicYearSettings,
} from "./academic-year.service.js";

export const academicYearController = createCrudController(
  academicYearService,
  academicYearCreateSchema,
  academicYearUpdateSchema,
);

export const academicYearSettingsController = {
  get: async (_req: Request, res: Response) => {
    res.json({ success: true, data: await getAcademicYearSettings() });
  },
  update: async (req: Request, res: Response) => {
    const input = institutionSettingsUpdateSchema.parse(req.body);
    res.json({
      success: true,
      data: await updateAcademicYearSettings(input.currentAcademicYearId),
    });
  },
};
