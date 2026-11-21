import { z } from "zod";
import { updateSchema as makeUpdateSchema } from "../../common/crud.js";

export const studentAttendanceCreateSchema = z.object({
  studentId: z.uuid(),
  date: z.coerce.date(),
  status: z.enum(["present", "absent", "leave"]),
  remarks: z.string().trim().nullable().optional(),
});
export const studentAttendanceUpdateSchema = makeUpdateSchema(
  studentAttendanceCreateSchema,
);

export const teacherAttendanceCreateSchema = z.object({
  teacherId: z.uuid(),
  date: z.coerce.date(),
  status: z.enum(["present", "absent", "leave"]),
});
export const teacherAttendanceUpdateSchema = makeUpdateSchema(
  teacherAttendanceCreateSchema,
);

export const attendanceListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(100),
  date: z.iso.date().optional(),
  classId: z.uuid().optional(),
  q: z.string().trim().max(120).optional(),
});
