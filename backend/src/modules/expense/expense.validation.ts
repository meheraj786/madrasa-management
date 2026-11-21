import { z } from "zod";
import { updateSchema as makeUpdateSchema } from "../../common/crud.js";

const expenseFieldsSchema = z.object({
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
  teacherId: z.uuid().nullable().optional(),
  salaryMonth: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/).nullable().optional(),
  remarks: z.string().trim().nullable().optional(),
});
const validateSalaryFields = (
  value: {
    category?: string;
    teacherId?: string | null;
    salaryMonth?: string | null;
  },
  context: z.RefinementCtx,
) => {
  const salaryFieldsProvided = Boolean(value.teacherId || value.salaryMonth);
  if (
    (value.category === "salary" || salaryFieldsProvided) &&
    (!value.teacherId || !value.salaryMonth)
  ) {
    context.addIssue({
      code: "custom",
      path: ["teacherId"],
      message: "A teacher and salary month are required for salary expenses",
    });
  }
  if (
    value.category !== undefined &&
    value.category !== "salary" &&
    (value.teacherId || value.salaryMonth)
  ) {
    context.addIssue({
      code: "custom",
      path: ["teacherId"],
      message: "Teacher and salary month are only valid for salary expenses",
    });
  }
};

export const expenseCreateSchema = expenseFieldsSchema.superRefine(
  validateSalaryFields,
);
export const expenseUpdateSchema = makeUpdateSchema(
  expenseFieldsSchema,
).superRefine(validateSalaryFields);
