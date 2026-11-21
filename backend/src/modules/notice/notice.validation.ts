import { z } from "zod";
import { updateSchema as makeUpdateSchema } from "../../common/crud.js";

export const noticeCreateSchema = z.object({
  title: z.string().trim().min(1),
  content: z.string().trim().min(1),
  targetAudience: z.enum(["all", "students", "teachers", "staff", "hostel"]),
  publishedAt: z.coerce.date().optional(),
  isActive: z.boolean().optional(),
});
export const noticeUpdateSchema = makeUpdateSchema(noticeCreateSchema);
