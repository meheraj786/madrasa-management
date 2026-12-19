import { z } from "zod";
import { dateSchema, uuidSchema } from "./common";

export const lifetimeMemberCreateSchema = z.object({
  memberNumber: z.string().trim().min(1).max(40),
  name: z.string().trim().min(1).max(200),
  age: z.coerce.number().int().positive().max(130),
  fatherOrHusband: z.string().trim().min(1).max(200),
  occupation: z.string().trim().min(1),
  mobile: z.string().trim().min(1).max(40),
  email: z.email().nullable().optional(),
  permanentAddress: z.string().trim().min(1),
  presentAddress: z.string().trim().nullable().optional(),
  memberType: z.enum(["ansari", "badri"]),
  annualMinimum: z.coerce.number().positive(),
  paymentFrequency: z.enum(["monthly", "yearly"]),
  joiningDate: dateSchema,
  countFromJanuary: z.boolean(),
  referrerName: z.string().trim().nullable().optional(),
  referrerPhone: z.string().trim().nullable().optional(),
});
export const lifetimeMemberUpdateSchema = lifetimeMemberCreateSchema
  .partial()
  .refine((value) => Object.keys(value).length > 0);

export const lifetimeMemberContributionSchema = z.object({
  id: uuidSchema,
  memberId: uuidSchema,
  month: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/),
  amount: z.coerce.number().nonnegative(),
  receivedAt: z.union([z.iso.date(), z.iso.datetime()]),
  paymentMethod: z.enum(["cash", "bkash", "nagad", "bank"]),
  remarks: z.string().nullable(),
  createdAt: z.iso.datetime().optional(),
});
const recordDateSchema = z
  .union([z.iso.date(), z.iso.datetime()])
  .transform((value) => value.slice(0, 10));
export const lifetimeMemberRecordSchema = lifetimeMemberCreateSchema
  .extend({
    id: uuidSchema,
    joiningDate: recordDateSchema,
    createdAt: z.iso.datetime().optional(),
    contributions: z.array(lifetimeMemberContributionSchema),
  });

export const lifetimeMemberCollectionSchema = z.object({
  memberId: uuidSchema,
  months: z.array(z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/)).min(1).max(12),
  receivedAt: dateSchema,
  paymentMethod: z.enum(["cash", "bkash", "nagad", "bank"]),
  remarks: z.string().trim().nullable().optional(),
});

export type LifetimeMemberCreate = z.output<typeof lifetimeMemberCreateSchema>;
export type LifetimeMemberRecord = z.output<typeof lifetimeMemberRecordSchema>;
export type LifetimeMemberContribution = z.output<
  typeof lifetimeMemberContributionSchema
>;
export type LifetimeMemberCollection = z.output<
  typeof lifetimeMemberCollectionSchema
>;
