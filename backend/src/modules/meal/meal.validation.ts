import { z } from "zod";
import { updateSchema as makeUpdateSchema } from "../../common/crud";

const dateSchema = z.iso.date();
const uuidSchema = z.uuid();

export const mealPlanCreateSchema = z.object({
  date: z.coerce.date(),
  mealType: z.enum(["breakfast", "lunch", "dinner"]),
  menu: z.string().trim().min(1),
});
export const mealPlanUpdateSchema = makeUpdateSchema(mealPlanCreateSchema);

export const mealAttendanceCreateSchema = z.object({
  studentId: z.uuid(),
  date: dateSchema,
  mealType: z.enum(["breakfast", "lunch", "dinner"]),
  mealPlanId: z.uuid().optional(),
  status: z.enum(["eaten", "skipped", "absent"]),
});
export const mealAttendanceUpdateSchema = makeUpdateSchema(
  mealAttendanceCreateSchema,
);

export const mealPlanListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  date: dateSchema.optional(),
  mealType: z.enum(["breakfast", "lunch", "dinner"]).optional(),
});

export const mealAttendanceListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  date: dateSchema.optional(),
  mealType: z.enum(["breakfast", "lunch", "dinner"]).optional(),
  classId: uuidSchema.optional(),
  studentId: uuidSchema.optional(),
  status: z.enum(["eaten", "skipped", "absent"]).optional(),
  q: z.string().trim().max(120).optional(),
});

export const mealStatsQuerySchema = z.object({ date: dateSchema });
