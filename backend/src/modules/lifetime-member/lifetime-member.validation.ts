import { z } from "zod";
import { updateSchema as makeUpdateSchema } from "../../common/crud.js";

const memberFieldsSchema = z.object({
  memberNumber: z.string().trim().min(1).max(40),
  name: z.string().trim().min(1).max(200),
  age: z.coerce.number().int().positive().max(130),
  fatherOrHusband: z.string().trim().min(1).max(200),
  occupation: z.string().trim().nullable().optional(),
  mobile: z.string().trim().min(1).max(40),
  email: z.email().nullable().optional(),
  permanentAddress: z.string().trim().min(1),
  presentAddress: z.string().trim().nullable().optional(),
  memberType: z.enum(["ansari", "badri"]),
  annualMinimum: z.coerce.number().positive(),
  paymentFrequency: z.enum(["monthly", "yearly"]),
  joiningDate: z.coerce.date(),
  countFromJanuary: z.boolean(),
  referrerName: z.string().trim().nullable().optional(),
  referrerPhone: z.string().trim().nullable().optional(),
});

export const lifetimeMemberCreateSchema = memberFieldsSchema;
export const lifetimeMemberUpdateSchema = makeUpdateSchema(memberFieldsSchema);

export const lifetimeMemberCollectionSchema = z.object({
  memberId: z.uuid(),
  months: z.array(z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/)).min(1).max(12),
  totalAmount: z.coerce.number().positive(),
  receivedAt: z.coerce.date(),
  paymentMethod: z.enum(["cash", "bkash", "nagad", "bank"]),
  remarks: z.string().trim().nullable().optional(),
}).superRefine((value, context) => {
  if (new Set(value.months).size !== value.months.length) {
    context.addIssue({
      code: "custom",
      path: ["months"],
      message: "Duplicate contribution months are not allowed",
    });
  }
});
