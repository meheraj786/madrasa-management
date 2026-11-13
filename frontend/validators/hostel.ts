import { z } from "zod";
import { dateSchema, uuidSchema } from "./common";

export const hostelRoomCreateSchema = z.object({
  roomNumber: z.string().trim().min(1),
  capacity: z.coerce.number().int().positive(),
  currentOccupancy: z.coerce.number().int().nonnegative().optional(),
  floor: z.string().trim().min(1),
  isActive: z.boolean().optional(),
});
export const hostelRoomUpdateSchema = hostelRoomCreateSchema
  .partial()
  .refine((value) => Object.keys(value).length > 0);

export const studentHostelCreateSchema = z.object({
  studentId: uuidSchema,
  roomId: uuidSchema,
  bedNumber: z.string().trim().min(1),
  allocatedDate: dateSchema,
  releaseDate: dateSchema.nullable().optional(),
  isActive: z.boolean().optional(),
});
export const studentHostelUpdateSchema = studentHostelCreateSchema
  .partial()
  .refine((value) => Object.keys(value).length > 0);

export type HostelRoomCreate = z.output<typeof hostelRoomCreateSchema>;
export type HostelRoomUpdate = z.output<typeof hostelRoomUpdateSchema>;
export type StudentHostelCreate = z.output<typeof studentHostelCreateSchema>;
export type StudentHostelUpdate = z.output<typeof studentHostelUpdateSchema>;
