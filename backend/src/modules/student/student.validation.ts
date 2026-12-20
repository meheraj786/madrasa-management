import { z } from "zod";
import { updateSchema as makeUpdateSchema } from "../../common/crud.js";

export const studentCreateSchema = z.object({
  studentId: z.string().trim().min(1),
  name: z.string().trim().min(1),
  nameBn: z.string().trim().min(1),
  dateOfBirth: z.coerce.date(),
  gender: z.enum(["male", "female"]),
  bloodGroup: z.string().trim().nullable().optional(),
  residentialType: z.enum(["residential", "non_residential"]),
  residentialLevel: z
    .enum(["full_residential", "residential", "partial_residential"])
    .nullable()
    .optional(),
  ageGroup: z
    .enum(["child", "adolescent", "young", "adult", "middle_aged", "elderly"])
    .nullable()
    .optional(),
  receivesImdad: z.boolean().optional(),
  imdadAmount: z.number().nonnegative().nullable().optional(),
  isRevertedMuslim: z.boolean().optional(),
  admissionDate: z.coerce.date(),
  classId: z.uuid().nullable().optional(),
  rollNumber: z.string().trim().min(1).nullable().optional(),
  guardianName: z.string().trim().min(1),
  guardianPhone: z.string().trim().min(1),
  guardianRelation: z.string().trim().min(1),
  address: z.string().trim().min(1),
  isActive: z.boolean().optional(),
  inactiveReason: z.string().trim().nullable().optional(),
});
export const studentUpdateSchema = makeUpdateSchema(studentCreateSchema);

export const studentListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  q: z.string().trim().max(120).optional(),
  classId: z.uuid().optional(),
  academicYear: z.string().trim().max(100).optional(),
  gender: z.enum(["male", "female"]).optional(),
  residentialType: z.enum(["residential", "non_residential"]).optional(),
  isActive: z
    .enum(["true", "false"])
    .transform((value) => value === "true")
    .optional(),
});
