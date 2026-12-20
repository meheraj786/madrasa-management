import { z } from "zod";
import { updateSchema as makeUpdateSchema } from "../../common/crud.js";

export const classCreateSchema = z.object({
  name: z.string().trim().min(1),
  section: z.string().trim().nullable().optional(),
  shift: z.enum(["morning", "day", "evening", "night"]),
  academicYearId: z.uuid().nullable().optional(),
  academicYear: z.string().trim().min(1).optional(),
});
export const classUpdateSchema = makeUpdateSchema(classCreateSchema);

export const classSubjectCreateSchema = z.object({
  classId: z.uuid(),
  subjectId: z.uuid(),
  teacherId: z.uuid(),
});
export const classSubjectUpdateSchema = makeUpdateSchema(
  classSubjectCreateSchema,
);
const classSubjectBatchItemSchema = z.object({
  subjectId: z.uuid(),
  teacherId: z.uuid(),
});
export const classSubjectBatchCreateSchema = z
  .object({
    classId: z.uuid(),
    assignments: z.array(classSubjectBatchItemSchema).min(1).max(100),
  })
  .superRefine(({ assignments }, context) => {
    const subjectIds = new Set<string>();
    assignments.forEach(({ subjectId }, index) => {
      if (subjectIds.has(subjectId)) {
        context.addIssue({
          code: "custom",
          message: "A subject can only be assigned once per class",
          path: ["assignments", index, "subjectId"],
        });
      }
      subjectIds.add(subjectId);
    });
  });
export const classEnrollmentCreateSchema = z.object({
  studentId: z.uuid(),
  rollNumber: z.string().trim().min(1),
  admissionDate: z.coerce.date(),
});
export const classEnrollmentUpdateSchema = z.object({
  rollNumber: z.string().trim().min(1),
  admissionDate: z.coerce.date(),
});
export const classSubjectListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  classId: z.uuid().optional(),
  subjectId: z.uuid().optional(),
  teacherId: z.uuid().optional(),
});

export const classListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  q: z.string().trim().max(120).optional(),
  shift: z.enum(["morning", "day", "evening", "night"]).optional(),
  academicYear: z.string().trim().max(30).optional(),
});
