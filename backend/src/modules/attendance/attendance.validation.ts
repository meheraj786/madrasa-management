import { z } from "zod";
import { updateSchema as makeUpdateSchema } from "../../common/crud";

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
