import { z } from "zod";
import { updateSchema as makeUpdateSchema } from "../../common/crud.js";

const donationFieldsSchema = z.object({
  donorName: z.string().trim().min(1),
  donorPhone: z.string().trim().nullable().optional(),
  receiptBookNumber: z.string().trim().nullable().optional(),
  amount: z.coerce.number().positive(),
  paymentMethod: z.string().trim().min(1),
  receivedAt: z.coerce.date().optional(),
  remarks: z.string().trim().nullable().optional(),
});
const donationTypeSchema = z.enum([
  "zakat",
  "sadaqah",
  "lillah",
  "construction",
  "general",
  "member_fee",
]);
export const donationCreateSchema = donationFieldsSchema.extend({
  donationType: z.enum(["zakat", "sadaqah", "lillah", "construction", "general"]),
});
export const donationUpdateSchema = makeUpdateSchema(
  donationFieldsSchema.extend({ donationType: donationTypeSchema }),
);
