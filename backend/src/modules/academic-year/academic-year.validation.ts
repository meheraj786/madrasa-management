import { z } from "zod";

export const academicYearCreateSchema = z.object({
  name: z.string().trim().min(1).max(30),
  startDate: z.coerce.date().nullable().optional(),
  endDate: z.coerce.date().nullable().optional(),
  isActive: z.boolean().optional(),
}).refine(
  (value) =>
    !value.startDate ||
    !value.endDate ||
    value.startDate <= value.endDate,
  { path: ["endDate"], message: "শেষ তারিখ শুরুর তারিখের পরে হতে হবে" },
);

export const academicYearUpdateSchema = z
  .object({
    name: z.string().trim().min(1).max(30).optional(),
    startDate: z.coerce.date().nullable().optional(),
    endDate: z.coerce.date().nullable().optional(),
    isActive: z.boolean().optional(),
  })
  .refine((value) => Object.keys(value).length > 0)
  .refine(
    (value) =>
      !value.startDate ||
      !value.endDate ||
      value.startDate <= value.endDate,
    { path: ["endDate"], message: "শেষ তারিখ শুরুর তারিখের পরে হতে হবে" },
  );

export const institutionSettingsUpdateSchema = z.object({
  currentAcademicYearId: z.uuid(),
});
