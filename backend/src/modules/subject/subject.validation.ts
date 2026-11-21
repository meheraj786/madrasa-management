import { z } from "zod";
import { updateSchema as makeUpdateSchema } from "../../common/crud.js";

export const subjectCreateSchema = z.object({
  name: z.string().trim().min(1),
  code: z.string().trim().min(1),
  type: z.enum(["general", "islamic", "hifz"]),
});
export const subjectUpdateSchema = makeUpdateSchema(subjectCreateSchema);

export const subjectListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  q: z.string().trim().max(120).optional(),
  type: z.enum(["general", "islamic", "hifz"]).optional(),
});
