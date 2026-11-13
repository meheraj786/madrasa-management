import { z } from "zod";
import { updateSchema as makeUpdateSchema } from "../../common/crud";

export const examCreateSchema = z.object({
  name: z.string().trim().min(1),
  classId: z.uuid(),
  examDate: z.coerce.date(),
  academicYear: z.string().trim().min(1),
});
export const examUpdateSchema = makeUpdateSchema(examCreateSchema);

export const examResultCreateSchema = z.object({
  examId: z.uuid(),
  studentId: z.uuid(),
  subjectId: z.uuid(),
  marksObtained: z.coerce.number().nonnegative(),
  totalMarks: z.coerce.number().positive(),
  grade: z.string().trim().min(1),
  remarks: z.string().trim().nullable().optional(),
});
export const examResultUpdateSchema = makeUpdateSchema(examResultCreateSchema);
