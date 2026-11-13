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
