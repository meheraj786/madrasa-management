import { z } from "zod";
import { updateSchema as makeUpdateSchema } from "../../common/crud.js";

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

export const hostelRoomListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  q: z.string().trim().max(120).optional(),
  floor: z.string().trim().max(60).optional(),
  isActive: z
    .enum(["true", "false"])
    .transform((value) => value === "true")
    .optional(),
});

export const studentHostelListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  q: z.string().trim().max(120).optional(),
  roomId: z.uuid().optional(),
  isActive: z
    .enum(["true", "false"])
    .transform((value) => value === "true")
    .optional(),
});
