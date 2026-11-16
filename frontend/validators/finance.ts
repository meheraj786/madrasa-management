import { z } from "zod";
import { dateSchema, dateTimeSchema, uuidSchema } from "./common";

export const donationCreateSchema = z.object({
  donorName: z.string().trim().min(1),
  donorPhone: z.string().trim().nullable().optional(),
  amount: z.coerce.number().positive(),
  donationType: z.enum([
    "zakat",
    "sadaqah",
    "lillah",
    "construction",
    "general",
    "member_fee",
  ]),
  paymentMethod: z.string().trim().min(1),
  receivedAt: dateTimeSchema.optional(),
  remarks: z.string().trim().nullable().optional(),
});
export const donationUpdateSchema = donationCreateSchema
  .partial()
  .refine((value) => Object.keys(value).length > 0);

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
  expenseDate: dateSchema,
  paymentMethod: z.string().trim().min(1),
  remarks: z.string().trim().nullable().optional(),
});
export const expenseUpdateSchema = expenseCreateSchema
  .partial()
  .refine((value) => Object.keys(value).length > 0);

export const feeStructureCreateSchema = z.object({
  classId: uuidSchema,
  feeType: z.enum(["admission", "monthly", "hostel", "exam", "other"]),
  amount: z.coerce.number().positive(),
  academicYear: z.string().trim().min(1),
  isActive: z.boolean().optional(),
});
export const feeStructureUpdateSchema = feeStructureCreateSchema
  .partial()
  .refine((value) => Object.keys(value).length > 0);

export const studentFeeCreateSchema = z.object({
  studentId: uuidSchema,
  feeStructureId: uuidSchema,
  amount: z.coerce.number().positive(),
  dueDate: dateSchema,
  status: z.enum(["pending", "partial", "paid", "overdue"]),
});
export const studentFeeUpdateSchema = studentFeeCreateSchema
  .partial()
  .refine((value) => Object.keys(value).length > 0);

export const feePaymentCreateSchema = z.object({
  studentFeeId: uuidSchema,
  amount: z.coerce.number().positive(),
  paymentMethod: z.enum(["cash", "bkash", "nagad", "bank"]),
  transactionId: z.string().trim().nullable().optional(),
  paidAt: dateTimeSchema.optional(),
  remarks: z.string().trim().nullable().optional(),
});
export const feePaymentUpdateSchema = feePaymentCreateSchema
  .partial()
  .refine((value) => Object.keys(value).length > 0);

export type DonationCreate = z.output<typeof donationCreateSchema>;
export type DonationUpdate = z.output<typeof donationUpdateSchema>;
export type ExpenseCreate = z.output<typeof expenseCreateSchema>;
export type ExpenseUpdate = z.output<typeof expenseUpdateSchema>;
export type FeeStructureCreate = z.output<typeof feeStructureCreateSchema>;
export type FeeStructureUpdate = z.output<typeof feeStructureUpdateSchema>;
export type StudentFeeCreate = z.output<typeof studentFeeCreateSchema>;
export type StudentFeeUpdate = z.output<typeof studentFeeUpdateSchema>;
export type FeePaymentCreate = z.output<typeof feePaymentCreateSchema>;
export type FeePaymentUpdate = z.output<typeof feePaymentUpdateSchema>;
