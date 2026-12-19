import { z } from "zod";
import { dateSchema, dateTimeSchema, uuidSchema } from "./common";

export const donationTypeSchema = z.enum([
  "zakat",
  "sadaqah",
  "lillah",
  "construction",
  "general",
  "member_fee",
]);
export const donationCreateTypeSchema = z.enum([
  "zakat",
  "sadaqah",
  "lillah",
  "construction",
  "general",
]);
const donationFieldsSchema = z.object({
  donorName: z.string().trim().min(1),
  donorPhone: z.string().trim().nullable().optional(),
  receiptBookNumber: z.string().trim().nullable().optional(),
  amount: z.coerce.number().positive(),
  paymentMethod: z.string().trim().min(1),
  receivedAt: dateTimeSchema.optional(),
  remarks: z.string().trim().nullable().optional(),
});
export const donationCreateSchema = donationFieldsSchema.extend({
  donationType: donationCreateTypeSchema,
});
export const donationUpdateSchema = donationFieldsSchema
  .partial()
  .extend({ donationType: donationTypeSchema.optional() })
  .refine((value) => Object.keys(value).length > 0);

const expenseFieldsSchema = z.object({
  category: z.enum([
    "salary",
    "food",
    "utility",
    "maintenance",
    "office",
    "other",
    "matbakh",
    "abashon",
    "owajifa",
    "shikkha_unnoyon",
    "onushthan",
    "procharona",
    "appayon",
    "jatayat",
  ]),
  title: z.string().trim().nullable().optional(),
  amount: z.coerce.number().positive(),
  quantity: z.preprocess(
    (value) => (value === "" || value == null ? null : value),
    z.coerce.number().positive().nullable(),
  ),
  rate: z.preprocess(
    (value) => (value === "" || value == null ? null : value),
    z.coerce.number().nonnegative().nullable(),
  ),
  expenseDate: dateSchema,
  paymentMethod: z.string().trim().min(1),
  teacherId: uuidSchema.nullable().optional(),
  salaryMonth: z
    .string()
    .regex(/^\d{4}-(0[1-9]|1[0-2])$/)
    .nullable()
    .optional(),
  remarks: z.string().trim().nullable().optional(),
});
const validateExpenseSalaryFields = (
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
      message: "শিক্ষক ও বেতনের মাস নির্বাচন করুন।",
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
      message: "শিক্ষক ও বেতনের মাস শুধু বেতন খাতের জন্য প্রযোজ্য।",
    });
  }
};
export const expenseCreateSchema = expenseFieldsSchema.superRefine(
  validateExpenseSalaryFields,
);
export const expenseUpdateSchema = expenseFieldsSchema
  .partial()
  .refine((value) => Object.keys(value).length > 0)
  .superRefine(validateExpenseSalaryFields);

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
  dueDate: dateSchema.optional(),
  ...feeCollectionPaymentFields,
}).superRefine((value, context) => {
  if (value.paidAmount > value.amount) {
    context.addIssue({
      code: "custom",
      path: ["paidAmount"],
      message: "জমার পরিমাণ মোট ফি-এর বেশি হতে পারবে না।",
    });
  }
  if (value.paidAmount < value.amount && !value.dueDate) {
    context.addIssue({
      code: "custom",
      path: ["dueDate"],
      message: "আংশিক বা বাকি ফি-এর জন্য জমার শেষ তারিখ দিন।",
    });
  }
  if (value.paidAmount > 0 && !value.paymentMethod) {
    context.addIssue({
      code: "custom",
      path: ["paymentMethod"],
      message: "জমা নিলে পরিশোধের মাধ্যম দিতে হবে।",
    });
  }
  if (
    (value.feeType === "monthly" || value.feeType === "hostel") &&
    !value.feeMonth
  ) {
    context.addIssue({
      code: "custom",
      path: ["feeMonth"],
      message: "মাসিক বা হোস্টেল ফি-এর মাস নির্বাচন করুন।",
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
      message: "শুধু মাসিক বা হোস্টেল ফি-এর জন্য মাস নির্বাচন করা যাবে।",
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
export type DonationType = z.output<typeof donationTypeSchema>;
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
