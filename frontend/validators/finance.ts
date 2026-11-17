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
  feeStructureId: uuidSchema.nullable().optional(),
  feeType: z.enum(["admission", "monthly", "hostel", "exam", "other"]).optional(),
  feeMonth: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/).nullable().optional(),
  examId: uuidSchema.nullable().optional(),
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

const feeCollectionPaymentFields = {
  paymentMethod: z.enum(["cash", "bkash", "nagad", "bank"]).optional(),
  transactionId: z.string().trim().nullable().optional(),
  paidAt: dateTimeSchema.optional(),
  remarks: z.string().trim().nullable().optional(),
};

const newFeeCollectionSchema = z.object({
  mode: z.literal("new"),
  classId: uuidSchema,
  studentId: uuidSchema,
  feeType: z.enum(["admission", "monthly", "hostel", "exam", "other"]),
  feeMonth: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/).nullable().optional(),
  examId: uuidSchema.nullable().optional(),
  amount: z.coerce.number().positive(),
  paidAmount: z.coerce.number().nonnegative(),
  dueDate: dateSchema,
  ...feeCollectionPaymentFields,
}).superRefine((value, context) => {
  if (value.paidAmount > value.amount) {
    context.addIssue({
      code: "custom",
      path: ["paidAmount"],
      message: "জমার পরিমাণ মোট ফি-এর বেশি হতে পারবে না।",
    });
  }
  if (value.paidAmount > 0 && !value.paymentMethod) {
    context.addIssue({
      code: "custom",
      path: ["paymentMethod"],
      message: "জমা নিলে পরিশোধের মাধ্যম দিতে হবে।",
    });
  }
  if (value.feeType === "monthly" && !value.feeMonth) {
    context.addIssue({
      code: "custom",
      path: ["feeMonth"],
      message: "মাসিক ফি-এর মাস নির্বাচন করুন।",
    });
  }
  if (value.feeType !== "monthly" && value.feeMonth) {
    context.addIssue({
      code: "custom",
      path: ["feeMonth"],
      message: "শুধু মাসিক ফি-এর জন্য মাস নির্বাচন করা যাবে।",
    });
  }
  if (value.feeType === "exam" && !value.examId) {
    context.addIssue({
      code: "custom",
      path: ["examId"],
      message: "পরীক্ষার ফি-এর জন্য পরীক্ষা নির্বাচন করুন।",
    });
  }
  if (value.feeType !== "exam" && value.examId) {
    context.addIssue({
      code: "custom",
      path: ["examId"],
      message: "শুধু পরীক্ষার ফি-এর জন্য পরীক্ষা নির্বাচন করা যাবে।",
    });
  }
});

const existingFeeCollectionSchema = z.object({
  mode: z.literal("existing"),
  classId: uuidSchema,
  studentId: uuidSchema,
  studentFeeId: uuidSchema,
  paidAmount: z.coerce.number().positive(),
  ...feeCollectionPaymentFields,
}).refine((value) => Boolean(value.paymentMethod), {
  path: ["paymentMethod"],
  message: "পরিশোধের মাধ্যম নির্বাচন করুন।",
});

export const feeCollectionCreateSchema = z.discriminatedUnion("mode", [
  newFeeCollectionSchema,
  existingFeeCollectionSchema,
]);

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
export type FeeCollectionCreate = z.output<typeof feeCollectionCreateSchema>;
