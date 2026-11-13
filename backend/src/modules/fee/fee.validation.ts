import { z } from "zod";
import { updateSchema as makeUpdateSchema } from "../../common/crud";

export const feeStructureCreateSchema = z.object({
  classId: z.uuid(),
  feeType: z.enum(["admission", "monthly", "hostel", "exam", "other"]),
  amount: z.coerce.number().positive(),
  academicYear: z.string().trim().min(1),
  isActive: z.boolean().optional(),
});
export const feeStructureUpdateSchema = makeUpdateSchema(
  feeStructureCreateSchema,
);

export const studentFeeCreateSchema = z.object({
  studentId: z.uuid(),
  feeStructureId: z.uuid(),
  amount: z.coerce.number().positive(),
  dueDate: z.coerce.date(),
  status: z.enum(["pending", "partial", "paid", "overdue"]),
});
export const studentFeeUpdateSchema = makeUpdateSchema(studentFeeCreateSchema);

export const feePaymentCreateSchema = z.object({
  studentFeeId: z.uuid(),
  amount: z.coerce.number().positive(),
  paymentMethod: z.enum(["cash", "bkash", "nagad", "bank"]),
  transactionId: z.string().trim().nullable().optional(),
  paidAt: z.coerce.date().optional(),
  remarks: z.string().trim().nullable().optional(),
});
export const feePaymentUpdateSchema = makeUpdateSchema(feePaymentCreateSchema);
