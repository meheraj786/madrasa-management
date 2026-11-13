import { z } from "zod";
import { updateSchema as makeUpdateSchema } from "../../common/crud";

export const studentCreateSchema = z.object({
  studentId: z.string().trim().min(1),
  name: z.string().trim().min(1),
  nameBn: z.string().trim().min(1),
  dateOfBirth: z.coerce.date(),
  gender: z.enum(["male", "female"]),
  bloodGroup: z.string().trim().nullable().optional(),
  residentialType: z.enum(["residential", "non_residential"]),
  admissionDate: z.coerce.date(),
  classId: z.uuid(),
  rollNumber: z.string().trim().min(1),
  guardianName: z.string().trim().min(1),
  guardianPhone: z.string().trim().min(1),
  guardianRelation: z.string().trim().min(1),
  address: z.string().trim().min(1),
  isActive: z.boolean().optional(),
});
export const studentUpdateSchema = makeUpdateSchema(studentCreateSchema);
