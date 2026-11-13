import { z } from "zod";
import { dateSchema, uuidSchema } from "./common";

export const examCreateSchema = z.object({
  name: z.string().trim().min(1),
  classId: uuidSchema,
  examDate: dateSchema,
  academicYear: z.string().trim().min(1),
});
export const examUpdateSchema = examCreateSchema
  .partial()
  .refine((value) => Object.keys(value).length > 0);

export const examResultCreateSchema = z.object({
  examId: uuidSchema,
  studentId: uuidSchema,
  subjectId: uuidSchema,
  marksObtained: z.coerce.number().nonnegative(),
  totalMarks: z.coerce.number().positive(),
  grade: z.string().trim().min(1),
  remarks: z.string().trim().nullable().optional(),
});
export const examResultUpdateSchema = examResultCreateSchema
  .partial()
  .refine((value) => Object.keys(value).length > 0);

export type ExamCreate = z.output<typeof examCreateSchema>;
export type ExamUpdate = z.output<typeof examUpdateSchema>;
export type ExamResultCreate = z.output<typeof examResultCreateSchema>;
export type ExamResultUpdate = z.output<typeof examResultUpdateSchema>;
