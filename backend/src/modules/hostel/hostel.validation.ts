import { z } from "zod";
import { updateSchema as makeUpdateSchema } from "../../common/crud";

export const hostelRoomCreateSchema = z.object({
  roomNumber: z.string().trim().min(1),
  capacity: z.coerce.number().int().positive(),
  currentOccupancy: z.coerce.number().int().nonnegative().optional(),
  floor: z.string().trim().min(1),
  isActive: z.boolean().optional(),
});
export const hostelRoomUpdateSchema = makeUpdateSchema(hostelRoomCreateSchema);

export const studentHostelCreateSchema = z.object({
  studentId: z.uuid(),
  roomId: z.uuid(),
  bedNumber: z.string().trim().min(1),
  allocatedDate: z.coerce.date(),
  releaseDate: z.coerce.date().nullable().optional(),
  isActive: z.boolean().optional(),
});
export const studentHostelUpdateSchema = makeUpdateSchema(
  studentHostelCreateSchema,
);
