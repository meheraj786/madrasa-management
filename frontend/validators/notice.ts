import { z } from "zod";
import { dateTimeSchema } from "./common";

export const noticeCreateSchema = z.object({
  title: z.string().trim().min(1),
  content: z.string().trim().min(1),
  targetAudience: z.enum(["all", "students", "teachers", "staff", "hostel"]),
  publishedAt: dateTimeSchema.optional(),
  isActive: z.boolean().optional(),
});
export const noticeUpdateSchema = noticeCreateSchema
  .partial()
  .refine((value) => Object.keys(value).length > 0);

export type NoticeCreate = z.output<typeof noticeCreateSchema>;
export type NoticeUpdate = z.output<typeof noticeUpdateSchema>;
