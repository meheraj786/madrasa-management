import { z } from "zod";

const monthSchema = z
  .string()
  .regex(/^\d{4}-(0[1-9]|1[0-2])$/, "মাস নির্বাচন করুন");
const nonnegative = z.coerce.number().nonnegative();

const salaryFields = {
  recipientType: z.enum(["teacher", "staff"]),
  teacherId: z.uuid().nullable().optional(),
  staffId: z.uuid().nullable().optional(),
  salaryMonth: monthSchema,
  paymentDate: z.coerce.date(),
  baseSalary: nonnegative,
  dailySalaryRate: nonnegative.nullable().optional(),
  deductions: nonnegative.default(0),
  extraDutyAllowance: nonnegative.default(0),
  bonus: nonnegative.default(0),
  previousDue: nonnegative.default(0),
  totalPaid: nonnegative,
  paymentMethod: z.string().trim().min(1),
  voucherNumber: z.string().trim().nullable().optional(),
  remarks: z.string().trim().nullable().optional(),
};

export const salaryCreateSchema = z
  .object(salaryFields)
  .superRefine((value, context) => {
    if (value.recipientType === "teacher" && !value.teacherId) {
      context.addIssue({
        code: "custom",
        path: ["teacherId"],
        message: "শিক্ষক নির্বাচন করুন",
      });
    }
    if (value.recipientType === "staff" && !value.staffId) {
      context.addIssue({
        code: "custom",
        path: ["staffId"],
        message: "কর্মচারী নির্বাচন করুন",
      });
    }
  });

export const salaryUpdateSchema = z
  .object({
    recipientType: z.enum(["teacher", "staff"]).optional(),
    teacherId: z.uuid().nullable().optional(),
    staffId: z.uuid().nullable().optional(),
    salaryMonth: monthSchema.optional(),
    paymentDate: z.coerce.date().optional(),
    baseSalary: nonnegative.optional(),
    dailySalaryRate: nonnegative.nullable().optional(),
    deductions: nonnegative.optional(),
    extraDutyAllowance: nonnegative.optional(),
    bonus: nonnegative.optional(),
    previousDue: nonnegative.optional(),
    totalPaid: nonnegative.optional(),
    paymentMethod: z.string().trim().min(1).optional(),
    voucherNumber: z.string().trim().nullable().optional(),
    remarks: z.string().trim().nullable().optional(),
  })
  .refine((value) => Object.keys(value).length > 0);
