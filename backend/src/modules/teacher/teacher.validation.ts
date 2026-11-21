import { z } from "zod";
import { updateSchema as makeUpdateSchema } from "../../common/crud.js";

export const teacherCreateSchema = z.object({
  teacherId: z.string().trim().min(1),
  name: z.string().trim().min(1),
  nameBn: z.string().trim().min(1),
  phone: z.string().trim().min(1),
  email: z.string().trim().email().nullable().optional(),
  designation: z.string().trim().min(1),
  joiningDate: z.coerce.date(),
  salary: z.coerce.number().nonnegative(),
  isActive: z.boolean().optional(),
});
export const teacherUpdateSchema = makeUpdateSchema(teacherCreateSchema);

export const teacherListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  q: z.string().trim().max(120).optional(),
  designation: z.string().trim().max(80).optional(),
  isActive: z
    .enum(["true", "false"])
    .transform((value) => value === "true")
    .optional(),
});
