import { z } from "zod";
import { updateSchema as makeUpdateSchema } from "../../common/crud";

export const mealPlanCreateSchema = z.object({
  date: z.coerce.date(),
  mealType: z.enum(["breakfast", "lunch", "dinner"]),
  menu: z.string().trim().min(1),
});
export const mealPlanUpdateSchema = makeUpdateSchema(mealPlanCreateSchema);

export const mealAttendanceCreateSchema = z.object({
  studentId: z.uuid(),
  mealPlanId: z.uuid(),
  status: z.enum(["eaten", "skipped", "absent"]),
});
export const mealAttendanceUpdateSchema = makeUpdateSchema(
  mealAttendanceCreateSchema,
);
