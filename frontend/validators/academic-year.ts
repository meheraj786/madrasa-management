import { z } from "zod";
import { dateSchema, dateTimeSchema, uuidSchema } from "./common";

export const academicYearCreateSchema = z
  .object({
    name: z.string().trim().min(1).max(30),
    startDate: z.preprocess(
      (value) => (value === "" ? null : value),
      dateSchema.nullable().optional(),
    ),
    endDate: z.preprocess(
      (value) => (value === "" ? null : value),
      dateSchema.nullable().optional(),
    ),
    isActive: z.boolean().optional(),
  })
  .refine(
    (value) =>
      !value.startDate ||
      !value.endDate ||
      value.startDate <= value.endDate,
    { path: ["endDate"], message: "শেষ তারিখ শুরুর তারিখের পরে হতে হবে" },
  );

export const academicYearUpdateSchema = z
  .object({
    name: z.string().trim().min(1).max(30).optional(),
    startDate: z.preprocess(
      (value) => (value === "" ? null : value),
      dateSchema.nullable().optional(),
    ),
    endDate: z.preprocess(
      (value) => (value === "" ? null : value),
      dateSchema.nullable().optional(),
    ),
    isActive: z.boolean().optional(),
  })
  .refine((value) => Object.keys(value).length > 0);

export const academicYearRecordSchema = z.object({
  id: uuidSchema,
  name: z.string(),
  startDate: dateSchema.nullable(),
  endDate: dateSchema.nullable(),
  isActive: z.boolean(),
  createdAt: dateTimeSchema.optional(),
});

export const institutionSettingsSchema = z.object({
  id: uuidSchema,
  currentAcademicYearId: uuidSchema.nullable(),
  currentAcademicYear: z
    .object({
      id: uuidSchema,
      name: z.string(),
      startDate: dateSchema.nullable(),
      endDate: dateSchema.nullable(),
      isActive: z.boolean(),
    })
    .nullable()
    .optional(),
});

export type AcademicYearCreate = z.output<typeof academicYearCreateSchema>;
