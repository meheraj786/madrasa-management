import { z } from "zod";
import { updateSchema as makeUpdateSchema } from "../../common/crud";

export const classCreateSchema = z.object({
  name: z.string().trim().min(1),
  section: z.string().trim().nullable().optional(),
  shift: z.enum(["morning", "day", "evening"]),
  academicYear: z.string().trim().min(1),
});
export const classUpdateSchema = makeUpdateSchema(classCreateSchema);

export const classSubjectCreateSchema = z.object({
  classId: z.uuid(),
  subjectId: z.uuid(),
  teacherId: z.uuid(),
});
export const classSubjectUpdateSchema = makeUpdateSchema(
  classSubjectCreateSchema,
);

export const classListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  q: z.string().trim().max(120).optional(),
  shift: z.enum(["morning", "day", "evening"]).optional(),
  academicYear: z.string().trim().max(30).optional(),
});
