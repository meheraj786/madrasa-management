import { z } from "zod";
import { updateSchema as makeUpdateSchema } from "../../common/crud.js";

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

const studentFeeBaseSchema = z.object({
  studentId: z.uuid(),
  feeStructureId: z.uuid().nullable().optional(),
  feeType: z.enum(["admission", "monthly", "hostel", "exam", "other"]).optional(),
  feeMonth: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/).nullable().optional(),
  examId: z.uuid().nullable().optional(),
  amount: z.coerce.number().positive(),
  dueDate: z.coerce.date(),
  status: z.enum(["pending", "partial", "paid", "overdue"]),
});
export const studentFeeCreateSchema = studentFeeBaseSchema.refine((value) => value.feeStructureId || value.feeType, {
  message: "A fee structure or fee category is required",
});
export const studentFeeUpdateSchema = makeUpdateSchema(studentFeeBaseSchema);

export const feePaymentCreateSchema = z.object({
  studentFeeId: z.uuid(),
  amount: z.coerce.number().positive(),
  paymentMethod: z.enum(["cash", "bkash", "nagad", "bank"]),
  transactionId: z.string().trim().nullable().optional(),
  paidAt: z.coerce.date().optional(),
  remarks: z.string().trim().nullable().optional(),
});
export const feePaymentUpdateSchema = makeUpdateSchema(feePaymentCreateSchema);

const feeCollectionPaymentFields = {
  paymentMethod: z.enum(["cash", "bkash", "nagad", "bank"]).optional(),
  transactionId: z.string().trim().nullable().optional(),
  paidAt: z.coerce.date().optional(),
  remarks: z.string().trim().nullable().optional(),
};

const newFeeCollectionSchema = z.object({
  mode: z.literal("new"),
  classId: z.uuid(),
  studentId: z.uuid(),
  feeType: z.enum(["admission", "monthly", "hostel", "exam", "other"]),
  feeMonth: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/).nullable().optional(),
  examId: z.uuid().nullable().optional(),
  amount: z.coerce.number().positive(),
  paidAmount: z.coerce.number().nonnegative(),
  dueDate: z.coerce.date().optional(),
  ...feeCollectionPaymentFields,
}).superRefine((value, context) => {
  if (value.paidAmount > value.amount) {
    context.addIssue({
      code: "custom",
      path: ["paidAmount"],
      message: "Payment cannot exceed the total fee",
    });
  }
  if (value.paidAmount < value.amount && !value.dueDate) {
    context.addIssue({
      code: "custom",
      path: ["dueDate"],
      message: "A due date is required when the fee is not paid in full",
    });
  }
  if (value.paidAmount > 0 && !value.paymentMethod) {
    context.addIssue({
      code: "custom",
      path: ["paymentMethod"],
      message: "A payment method is required when receiving payment",
    });
  }
  if (
    (value.feeType === "monthly" || value.feeType === "hostel") &&
    !value.feeMonth
  ) {
    context.addIssue({
      code: "custom",
      path: ["feeMonth"],
      message: "A fee month is required for monthly or hostel fees",
    });
  }
  if (
    value.feeType !== "monthly" &&
    value.feeType !== "hostel" &&
    value.feeMonth
  ) {
    context.addIssue({
      code: "custom",
      path: ["feeMonth"],
      message: "A fee month is only valid for monthly or hostel fees",
    });
  }
  if (value.feeType === "exam" && !value.examId) {
    context.addIssue({
      code: "custom",
      path: ["examId"],
      message: "An exam is required for exam fees",
    });
  }
  if (value.feeType !== "exam" && value.examId) {
    context.addIssue({
      code: "custom",
      path: ["examId"],
      message: "An exam is only valid for exam fees",
    });
  }
});

const existingFeeCollectionSchema = z.object({
  mode: z.literal("existing"),
  classId: z.uuid(),
  studentId: z.uuid(),
  studentFeeId: z.uuid(),
  paidAmount: z.coerce.number().positive(),
  ...feeCollectionPaymentFields,
}).refine((value) => Boolean(value.paymentMethod), {
  path: ["paymentMethod"],
  message: "A payment method is required",
});

export const feeCollectionCreateSchema = z.discriminatedUnion("mode", [
  newFeeCollectionSchema,
  existingFeeCollectionSchema,
]);
