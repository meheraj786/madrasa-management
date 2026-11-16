import { z } from "zod";
import { dateSchema, dateTimeSchema, uuidSchema } from "./common";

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
  date: dateSchema,
  mealType: z.enum(["breakfast", "lunch", "dinner"]),
  mealPlanId: uuidSchema.optional(),
  status: z.enum(["eaten", "skipped", "absent"]),
});
export const mealAttendanceUpdateSchema = mealAttendanceCreateSchema
  .partial()
  .refine((value) => Object.keys(value).length > 0);

export const mealStatsSchema = z.object({
  date: dateSchema,
  plannedMeals: z.number().int().nonnegative(),
  eaten: z.number().int().nonnegative(),
  skipped: z.number().int().nonnegative(),
  absent: z.number().int().nonnegative(),
  totalAttendance: z.number().int().nonnegative(),
});

export const mealPlanListItemSchema = mealPlanCreateSchema.extend({
  id: uuidSchema,
  createdAt: dateTimeSchema,
  mealAttendances: z.object({
    eaten: z.number().int().nonnegative(),
    skipped: z.number().int().nonnegative(),
    absent: z.number().int().nonnegative(),
  }),
});

export const mealAttendanceListItemSchema = mealAttendanceCreateSchema.extend({
  id: uuidSchema,
  createdAt: dateTimeSchema,
  mealPlanId: uuidSchema.nullable().optional(),
  student: z.object({
    id: uuidSchema,
    studentId: z.string(),
    name: z.string(),
    nameBn: z.string(),
    classId: uuidSchema,
  }),
  mealPlan: z
    .object({
      id: uuidSchema,
      date: dateSchema,
      mealType: z.enum(["breakfast", "lunch", "dinner"]),
      menu: z.string(),
    })
    .nullable(),
});

export type MealPlanCreate = z.output<typeof mealPlanCreateSchema>;
export type MealPlanUpdate = z.output<typeof mealPlanUpdateSchema>;
export type MealAttendanceCreate = z.output<typeof mealAttendanceCreateSchema>;
export type MealAttendanceUpdate = z.output<typeof mealAttendanceUpdateSchema>;
export type MealStats = z.output<typeof mealStatsSchema>;
export type MealPlanListItem = z.output<typeof mealPlanListItemSchema>;
export type MealAttendanceListItem = z.output<
  typeof mealAttendanceListItemSchema
>;
