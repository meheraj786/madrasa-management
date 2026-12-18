import { z } from "zod";
import { dateSchema, dateTimeSchema, uuidSchema } from "./common";

export const agendaCreateSchema = z.object({
  topic: z.string().trim().min(1).max(200),
  decision: z.string().trim().nullable().optional(),
  decisionDate: dateSchema.nullable().optional(),
  dueDate: dateSchema.nullable().optional(),
  priority: z.enum(["low", "medium", "high", "urgent"]),
  description: z.string().trim().min(1),
  status: z.enum(["pending", "in_progress", "completed", "cancelled"]),
});
export const agendaUpdateSchema = agendaCreateSchema
  .partial()
  .refine((value) => Object.keys(value).length > 0);

export const agendaCommentCreateSchema = z.object({
  comment: z.string().trim().min(1).max(10000),
});

export const agendaCommentRecordSchema = agendaCommentCreateSchema.extend({
  id: uuidSchema,
  agendaId: uuidSchema,
  adminId: uuidSchema,
  createdAt: dateTimeSchema,
  updatedAt: dateTimeSchema,
});

export const agendaCommentSchema = agendaCommentRecordSchema.extend({
  admin: z.object({ id: uuidSchema, name: z.string() }),
});

export const agendaRecordSchema = agendaCreateSchema.extend({
  id: uuidSchema,
  createdAt: dateTimeSchema,
  updatedAt: dateTimeSchema,
});

export const agendaDetailSchema = agendaRecordSchema.extend({
  comments: z.array(agendaCommentSchema),
});

export type AgendaCreate = z.output<typeof agendaCreateSchema>;
export type AgendaRecord = z.output<typeof agendaRecordSchema>;
export type AgendaDetail = z.output<typeof agendaDetailSchema>;
export type AgendaComment = z.output<typeof agendaCommentSchema>;
