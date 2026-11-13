import { z } from "zod";
import { updateSchema as makeUpdateSchema } from "../../common/crud";

export const subjectCreateSchema = z.object({
  name: z.string().trim().min(1),
  code: z.string().trim().min(1),
  type: z.enum(["general", "islamic", "hifz"]),
});
export const subjectUpdateSchema = makeUpdateSchema(subjectCreateSchema);
