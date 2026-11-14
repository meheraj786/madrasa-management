import { z } from "zod";
import { dateSchema, dateTimeSchema, uuidSchema } from "./common";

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

export const hostelStatsSchema = z.object({
  totalRooms: z.number().int().nonnegative(),
  activeRooms: z.number().int().nonnegative(),
  totalBeds: z.number().int().nonnegative(),
  occupiedBeds: z.number().int().nonnegative(),
  availableBeds: z.number().int().nonnegative(),
  inactiveAllocations: z.number().int().nonnegative(),
  occupancyPercentage: z.number().min(0),
});

export const hostelRoomListItemSchema = hostelRoomCreateSchema.extend({
  id: uuidSchema,
  createdAt: dateTimeSchema.optional(),
  allocations: z.number().int().nonnegative(),
});

export const studentHostelListItemSchema = studentHostelCreateSchema.extend({
  id: uuidSchema,
  student: z.object({
    id: uuidSchema,
    studentId: z.string(),
    name: z.string(),
    nameBn: z.string(),
    guardianPhone: z.string(),
    residentialType: z.enum(["residential", "non_residential"]),
  }),
  room: z.object({
    id: uuidSchema,
    roomNumber: z.string(),
    floor: z.string(),
    capacity: z.number().int(),
  }),
});

export type HostelRoomCreate = z.output<typeof hostelRoomCreateSchema>;
export type HostelRoomUpdate = z.output<typeof hostelRoomUpdateSchema>;
export type StudentHostelCreate = z.output<typeof studentHostelCreateSchema>;
export type StudentHostelUpdate = z.output<typeof studentHostelUpdateSchema>;
export type HostelStats = z.output<typeof hostelStatsSchema>;
export type HostelRoomListItem = z.output<typeof hostelRoomListItemSchema>;
export type StudentHostelListItem = z.output<
  typeof studentHostelListItemSchema
>;
