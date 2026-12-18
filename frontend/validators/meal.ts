import { z } from "zod";
import { dateSchema, uuidSchema } from "./common";

export const mealStatusSchema = z.enum(["eaten", "skipped", "absent"]);

export const dailyMealAttendanceRowSchema = z.object({
  studentId: uuidSchema,
  studentCode: z.string(),
  name: z.string(),
  nameBn: z.string(),
  classId: uuidSchema.nullable(),
  rollNumber: z.string(),
  breakfast: mealStatusSchema.nullable(),
  lunch: mealStatusSchema.nullable(),
  dinner: mealStatusSchema.nullable(),
});

export const dailyMealAttendanceSchema = z.array(dailyMealAttendanceRowSchema);

const dailyMealStudentInputSchema = z
  .object({
    studentId: uuidSchema,
    breakfast: z.boolean(),
    lunch: z.boolean(),
    dinner: z.boolean(),
    absent: z.boolean(),
  })
  .refine(
    (student) =>
      !student.absent ||
      (!student.breakfast && !student.lunch && !student.dinner),
    "অনুপস্থিত শিক্ষার্থীকে খাবার গ্রহণকারী হিসেবে চিহ্নিত করা যাবে না।",
  );

export const dailyMealAttendanceSaveSchema = z.object({
  date: dateSchema,
  classId: uuidSchema.nullable(),
  students: z.array(dailyMealStudentInputSchema).min(1).max(1000),
});

export const dailyMealAttendanceResultSchema = z.object({
  date: dateSchema,
  classId: uuidSchema.nullable(),
  students: z.number().int().nonnegative(),
});

export type DailyMealAttendanceRow = z.output<
  typeof dailyMealAttendanceRowSchema
>;
export type DailyMealAttendanceSave = z.output<
  typeof dailyMealAttendanceSaveSchema
>;
