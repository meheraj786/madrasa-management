import { z } from "zod";
import { updateSchema as makeUpdateSchema } from "../../common/crud.js";

export const subjectCreateSchema = z.object({
  name: z.string().trim().min(1),
  code: z.preprocess(
    (value) =>
      typeof value === "string" && value.trim() === "" ? null : value,
    z.string().trim().min(1).nullable().optional(),
  ),
  type: z.enum([
    "general",
    "islamic",
    "hifz",
    "quran",
    "akaid",
    "masayel",
    "sirat",
    "ferake_batila",
    "dua",
    "bishoy_vittik_taleem",
    "tajbid_mashk",
    "darse_quran",
    "bishoy_vittik_muhajra",
  ]),
});
export const subjectUpdateSchema = makeUpdateSchema(subjectCreateSchema);

export const subjectListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  q: z.string().trim().max(120).optional(),
  type: subjectCreateSchema.shape.type.optional(),
});
