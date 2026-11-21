import { z } from "zod";
import { updateSchema as makeUpdateSchema } from "../../common/crud.js";

const dateSchema = z.iso.date();
const uuidSchema = z.uuid();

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

const dailyMealStudentSchema = z
  .object({
    studentId: uuidSchema,
    breakfast: z.boolean(),
    lunch: z.boolean(),
    dinner: z.boolean(),
    absent: z.boolean(),
  })
  .superRefine((student, context) => {
    if (
      student.absent &&
      (student.breakfast || student.lunch || student.dinner)
    ) {
      context.addIssue({
        code: "custom",
        message: "An absent student cannot be marked as having eaten",
      });
    }
  });

export const dailyMealAttendanceSaveSchema = z
  .object({
    date: dateSchema,
    classId: uuidSchema.nullable(),
    students: z.array(dailyMealStudentSchema).min(1).max(1000),
  })
  .superRefine(({ students }, context) => {
    const studentIds = new Set<string>();
    students.forEach(({ studentId }, index) => {
      if (studentIds.has(studentId)) {
        context.addIssue({
          code: "custom",
          message: "A student can only be included once",
          path: ["students", index, "studentId"],
        });
      }
      studentIds.add(studentId);
    });
  });

export const dailyMealAttendanceQuerySchema = z.object({
  date: dateSchema,
  classId: uuidSchema.nullable().optional(),
});
