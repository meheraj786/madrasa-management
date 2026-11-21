import { z } from "zod";
import { updateSchema as makeUpdateSchema } from "../../common/crud.js";

export const examCreateSchema = z.object({
  name: z.string().trim().min(1),
  classId: z.uuid(),
  examDate: z.coerce.date(),
  academicYear: z.string().trim().min(1),
  isCancelled: z.boolean().optional(),
});
export const examUpdateSchema = makeUpdateSchema(examCreateSchema);

export const examResultCreateSchema = z.object({
  examId: z.uuid(),
  studentId: z.uuid(),
  subjectId: z.uuid(),
  marksObtained: z.coerce.number().nonnegative(),
  totalMarks: z.coerce.number().positive(),
  grade: z.string().trim().min(1),
  status: z.enum(["graded", "absent"]).optional(),
  remarks: z.string().trim().nullable().optional(),
});
export const examResultUpdateSchema = makeUpdateSchema(examResultCreateSchema);

const examScheduleBaseSchema = z.object({
  name: z.string().trim().min(1),
  classId: z.uuid(),
  subjectId: z.uuid(),
  academicYear: z.string().trim().min(1),
  examDate: z.coerce.date(),
  startTime: z.string().regex(/^\d{2}:\d{2}(?::\d{2})?$/),
  endTime: z.string().regex(/^\d{2}:\d{2}(?::\d{2})?$/),
});
export const examScheduleCreateSchema = examScheduleBaseSchema.refine(
  (value) => value.endTime > value.startTime,
  { path: ["endTime"], message: "End time must be after start time" },
);
export const examScheduleUpdateSchema = makeUpdateSchema(examScheduleBaseSchema).refine(
  (value) => !value.startTime || !value.endTime || value.endTime > value.startTime,
  { path: ["endTime"], message: "End time must be after start time" },
);
