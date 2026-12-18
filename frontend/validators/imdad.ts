import { z } from "zod";
import { dateSchema, dateTimeSchema, uuidSchema } from "./common";

const monthSchema = z
  .string()
  .regex(/^\d{4}-(0[1-9]|1[0-2])$/, "মাস নির্বাচন করুন");

export const imdadStudentCreateSchema = z.object({
  studentId: uuidSchema,
  monthlyBudget: z.coerce.number().nonnegative(),
});
export const imdadStudentUpdateSchema = z.object({
  monthlyBudget: z.coerce.number().nonnegative(),
});

export const imdadRosterItemSchema = z.object({
  studentId: uuidSchema,
  monthlyBudget: z.coerce.number().nonnegative(),
  isActive: z.boolean(),
  isLegacy: z.boolean(),
  student: z.object({
    id: uuidSchema,
    studentId: z.string(),
    name: z.string(),
    nameBn: z.string(),
  }),
});

export const imdadMonthlyRecordCreateSchema = z.object({
  studentId: uuidSchema,
  month: monthSchema,
  budgetAmount: z.coerce.number().nonnegative(),
  amountReceived: z.coerce.number().nonnegative(),
  receivedDate: dateSchema,
  extraCostAmount: z.coerce.number().nonnegative(),
  extraCostNote: z.string().trim().nullable().optional(),
});
export const imdadMonthlyRecordUpdateSchema =
  imdadMonthlyRecordCreateSchema
    .partial()
    .refine((value) => Object.keys(value).length > 0);

export const imdadMonthlyRecordSchema =
  imdadMonthlyRecordCreateSchema.extend({
    id: uuidSchema,
    month: dateSchema,
    createdAt: dateTimeSchema,
    updatedAt: dateTimeSchema,
  });

export type ImdadStudentCreate = z.output<typeof imdadStudentCreateSchema>;
export type ImdadRosterItem = z.output<typeof imdadRosterItemSchema>;
export type ImdadMonthlyRecordCreate = z.output<
  typeof imdadMonthlyRecordCreateSchema
>;
export type ImdadMonthlyRecord = z.output<typeof imdadMonthlyRecordSchema>;
