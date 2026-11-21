import { z } from "zod";
import { updateSchema as makeUpdateSchema } from "../../common/crud.js";

export const staffCreateSchema = z.object({
  name: z.string().trim().min(1),
  phone: z.string().trim().min(1),
  designation: z.string().trim().min(1),
  salary: z.coerce.number().nonnegative(),
  joiningDate: z.coerce.date(),
  isActive: z.boolean().optional(),
});
export const staffUpdateSchema = makeUpdateSchema(staffCreateSchema);
