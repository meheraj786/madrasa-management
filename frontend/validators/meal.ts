import { z } from "zod";
import { dateSchema, uuidSchema } from "./common";

export const mealPlanCreateSchema = z.object({
  date: dateSchema,
  mealType: z.enum(["breakfast", "lunch", "dinner"]),
  menu: z.string().trim().min(1),
});
export const mealPlanUpdateSchema = mealPlanCreateSchema
  .partial()
  .refine((value) => Object.keys(value).length > 0);

export const mealAttendanceCreateSchema = z.object({
  studentId: uuidSchema,
  mealPlanId: uuidSchema,
  status: z.enum(["eaten", "skipped", "absent"]),
});
export const mealAttendanceUpdateSchema = mealAttendanceCreateSchema
  .partial()
  .refine((value) => Object.keys(value).length > 0);

export type MealPlanCreate = z.output<typeof mealPlanCreateSchema>;
export type MealPlanUpdate = z.output<typeof mealPlanUpdateSchema>;
export type MealAttendanceCreate = z.output<typeof mealAttendanceCreateSchema>;
export type MealAttendanceUpdate = z.output<typeof mealAttendanceUpdateSchema>;
