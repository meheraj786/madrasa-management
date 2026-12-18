import { z } from "zod";
import { updateSchema as makeUpdateSchema } from "../../common/crud.js";

const monthSchema = z
  .string()
  .regex(/^\d{4}-(0[1-9]|1[0-2])$/, "Month must use YYYY-MM format");

export const imdadStudentCreateSchema = z.object({
  studentId: z.uuid(),
  monthlyBudget: z.coerce.number().nonnegative(),
});
export const imdadStudentUpdateSchema = z.object({
  monthlyBudget: z.coerce.number().nonnegative(),
});

export const imdadMonthlyRecordCreateSchema = z.object({
  studentId: z.uuid(),
  month: monthSchema,
  budgetAmount: z.coerce.number().nonnegative(),
  amountReceived: z.coerce.number().nonnegative(),
  receivedDate: z.coerce.date(),
  extraCostAmount: z.coerce.number().nonnegative().default(0),
  extraCostNote: z.string().trim().nullable().optional(),
});
export const imdadMonthlyRecordUpdateSchema = makeUpdateSchema(
  imdadMonthlyRecordCreateSchema,
);
