import { z } from "zod";
import { updateSchema as makeUpdateSchema } from "../../common/crud";

export const expenseCreateSchema = z.object({
  category: z.enum([
    "salary",
    "food",
    "utility",
    "maintenance",
    "office",
    "other",
  ]),
  title: z.string().trim().min(1),
  amount: z.coerce.number().positive(),
  expenseDate: z.coerce.date(),
  paymentMethod: z.string().trim().min(1),
  remarks: z.string().trim().nullable().optional(),
});
export const expenseUpdateSchema = makeUpdateSchema(expenseCreateSchema);
