import { z } from "zod";
import { updateSchema as makeUpdateSchema } from "../../common/crud.js";

export const agendaCreateSchema = z.object({
  topic: z.string().trim().min(1).max(200),
  decision: z.string().trim().nullable().optional(),
  decisionDate: z.coerce.date().nullable().optional(),
  dueDate: z.coerce.date().nullable().optional(),
  priority: z.enum(["low", "medium", "high", "urgent"]),
  description: z.string().trim().min(1),
  status: z.enum(["pending", "in_progress", "completed", "cancelled"]),
});
export const agendaUpdateSchema = makeUpdateSchema(agendaCreateSchema);

export const agendaCommentCreateSchema = z.object({
  comment: z.string().trim().min(1).max(10000),
});
export const agendaCommentUpdateSchema = agendaCommentCreateSchema;
