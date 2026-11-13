import { z } from "zod";
import { dateSchema, uuidSchema } from "./common";

export const studentAttendanceCreateSchema = z.object({
  studentId: uuidSchema,
  date: dateSchema,
  status: z.enum(["present", "absent", "leave"]),
  remarks: z.string().trim().nullable().optional(),
});
export const studentAttendanceUpdateSchema = studentAttendanceCreateSchema
  .partial()
  .refine((value) => Object.keys(value).length > 0);

export const teacherAttendanceCreateSchema = z.object({
  teacherId: uuidSchema,
  date: dateSchema,
  status: z.enum(["present", "absent", "leave"]),
});
export const teacherAttendanceUpdateSchema = teacherAttendanceCreateSchema
  .partial()
  .refine((value) => Object.keys(value).length > 0);

export type StudentAttendanceCreate = z.output<
  typeof studentAttendanceCreateSchema
>;
export type StudentAttendanceUpdate = z.output<
  typeof studentAttendanceUpdateSchema
>;
export type TeacherAttendanceCreate = z.output<
  typeof teacherAttendanceCreateSchema
>;
export type TeacherAttendanceUpdate = z.output<
  typeof teacherAttendanceUpdateSchema
>;
