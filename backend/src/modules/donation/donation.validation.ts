import { z } from "zod";
import { updateSchema as makeUpdateSchema } from "../../common/crud.js";

export const donationCreateSchema = z.object({
  donorName: z.string().trim().min(1),
  donorPhone: z.string().trim().nullable().optional(),
  receiptBookNumber: z.string().trim().nullable().optional(),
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
  receivedAt: z.coerce.date().optional(),
  remarks: z.string().trim().nullable().optional(),
});
export const donationUpdateSchema = makeUpdateSchema(donationCreateSchema);
