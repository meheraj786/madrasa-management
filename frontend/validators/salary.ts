import { z } from "zod";
import { dateSchema, dateTimeSchema, uuidSchema } from "./common";

export const salaryCreateSchema = z
  .object({
    recipientType: z.enum(["teacher", "staff"]),
    teacherId: uuidSchema.nullable().optional(),
    staffId: uuidSchema.nullable().optional(),
    salaryMonth: z
      .string()
      .regex(/^\d{4}-(0[1-9]|1[0-2])$/, "মাস নির্বাচন করুন"),
    paymentDate: dateSchema,
    baseSalary: z.coerce.number().nonnegative(),
    dailySalaryRate: z.coerce.number().nonnegative().nullable().optional(),
    deductions: z.coerce.number().nonnegative().optional(),
    extraDutyAllowance: z.coerce.number().nonnegative().optional(),
    bonus: z.coerce.number().nonnegative().optional(),
    previousDue: z.coerce.number().nonnegative().optional(),
    totalPaid: z.coerce.number().nonnegative(),
    paymentMethod: z.string().trim().min(1),
    voucherNumber: z.string().trim().nullable().optional(),
    remarks: z.string().trim().nullable().optional(),
  })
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

export const salaryUpdateSchema = z.object({
  recipientType: z.enum(["teacher", "staff"]).optional(),
  teacherId: uuidSchema.nullable().optional(),
  staffId: uuidSchema.nullable().optional(),
  salaryMonth: z
    .string()
    .regex(/^\d{4}-(0[1-9]|1[0-2])$/, "মাস নির্বাচন করুন")
    .optional(),
  paymentDate: dateSchema.optional(),
  baseSalary: z.coerce.number().nonnegative().optional(),
  dailySalaryRate: z.coerce.number().nonnegative().nullable().optional(),
  deductions: z.coerce.number().nonnegative().optional(),
  extraDutyAllowance: z.coerce.number().nonnegative().optional(),
  bonus: z.coerce.number().nonnegative().optional(),
  previousDue: z.coerce.number().nonnegative().optional(),
  totalPaid: z.coerce.number().nonnegative().optional(),
  paymentMethod: z.string().trim().min(1).optional(),
  voucherNumber: z.string().trim().nullable().optional(),
  remarks: z.string().trim().nullable().optional(),
}).refine((value) => Object.keys(value).length > 0);

export const salaryRecordSchema = salaryCreateSchema.extend({
  id: uuidSchema,
  totalPayable: z.coerce.number().nonnegative(),
  balance: z.coerce.number().nonnegative(),
  createdAt: dateTimeSchema,
  updatedAt: dateTimeSchema,
  teacher: z
    .object({
      id: uuidSchema,
      teacherId: z.string(),
      name: z.string(),
      nameBn: z.string(),
      designation: z.string(),
      salary: z.coerce.number().nonnegative(),
    })
    .nullish(),
  staff: z
    .object({
      id: uuidSchema,
      name: z.string(),
      designation: z.string(),
      salary: z.coerce.number().nonnegative(),
    })
    .nullish(),
});

export type SalaryCreate = z.output<typeof salaryCreateSchema>;
export type SalaryRecord = z.output<typeof salaryRecordSchema>;
