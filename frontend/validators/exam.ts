import { z } from "zod";
import { dateSchema, timeSchema, uuidSchema } from "./common";

export const examCreateSchema = z.object({
  name: z.string().trim().min(1),
  classId: uuidSchema,
  examDate: dateSchema,
  academicYear: z.string().trim().min(1),
  isCancelled: z.boolean().optional(),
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
  status: z.enum(["graded", "absent"]).default("graded"),
  remarks: z.string().trim().nullable().optional(),
});
export const examResultUpdateSchema = examResultCreateSchema
  .partial()
  .refine((value) => Object.keys(value).length > 0);

const examScheduleBaseSchema = z.object({
  name: z.string().trim().min(1),
  classId: uuidSchema,
  subjectId: uuidSchema,
  academicYear: z.string().trim().min(1),
  examDate: dateSchema,
  startTime: timeSchema,
  endTime: timeSchema,
});
export const examScheduleCreateSchema = examScheduleBaseSchema.refine(
  (value) => value.endTime > value.startTime,
  { path: ["endTime"], message: "শেষ সময় শুরুর সময়ের পরে হতে হবে।" },
);
export const examScheduleUpdateSchema = examScheduleBaseSchema
  .partial()
  .refine((value) => Object.keys(value).length > 0)
  .refine((value) =>
    !value.startTime || !value.endTime || value.endTime > value.startTime,
  { path: ["endTime"], message: "শেষ সময় শুরুর সময়ের পরে হতে হবে।" });

export type ExamCreate = z.output<typeof examCreateSchema>;
export type ExamUpdate = z.output<typeof examUpdateSchema>;
export type ExamResultCreate = z.output<typeof examResultCreateSchema>;
export type ExamResultUpdate = z.output<typeof examResultUpdateSchema>;
export type ExamScheduleCreate = z.output<typeof examScheduleCreateSchema>;
export type ExamScheduleUpdate = z.output<typeof examScheduleUpdateSchema>;
