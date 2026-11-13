import { z } from "zod";
import { updateSchema as makeUpdateSchema } from "../../common/crud";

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
