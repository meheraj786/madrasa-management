import { z } from "zod";
import { dateSchema, dateTimeSchema, uuidSchema } from "./common";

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

const attendanceResponseDateSchema = z
  .union([dateSchema, z.iso.datetime()])
  .transform((value) => value.slice(0, 10));

export const attendanceListQuerySchema = z.object({
  date: dateSchema.optional(),
  classId: uuidSchema.optional(),
  q: z.string().trim().max(120).optional(),
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
});

export const studentAttendanceListItemSchema =
  studentAttendanceCreateSchema.extend({
    id: uuidSchema,
    date: attendanceResponseDateSchema,
    createdAt: dateTimeSchema,
    student: z.object({
      id: uuidSchema,
      studentId: z.string(),
      name: z.string(),
      nameBn: z.string(),
      classId: uuidSchema.nullable(),
      rollNumber: z.string().nullable(),
    }),
  });

export const teacherAttendanceListItemSchema =
  teacherAttendanceCreateSchema.extend({
    id: uuidSchema,
    date: attendanceResponseDateSchema,
    createdAt: dateTimeSchema,
    teacher: z.object({
      id: uuidSchema,
      teacherId: z.string(),
      name: z.string(),
      nameBn: z.string(),
      designation: z.string(),
    }),
  });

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
export type AttendanceListQuery = z.output<typeof attendanceListQuerySchema>;
export type StudentAttendanceListItem = z.output<
  typeof studentAttendanceListItemSchema
>;
export type TeacherAttendanceListItem = z.output<
  typeof teacherAttendanceListItemSchema
>;
