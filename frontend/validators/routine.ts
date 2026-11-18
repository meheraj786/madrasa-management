import { z } from "zod";
import { timeSchema, uuidSchema } from "./common";

export const timetableCreateSchema = z.object({
  classId: uuidSchema,
  subjectId: uuidSchema,
  teacherId: uuidSchema,
  dayOfWeek: z.enum([
    "saturday",
    "sunday",
    "monday",
    "tuesday",
    "wednesday",
    "thursday",
    "friday",
  ]),
  startTime: timeSchema,
  endTime: timeSchema,
  room: z.string().trim().nullable().optional(),
});
export const timetableUpdateSchema = timetableCreateSchema
  .partial()
  .refine((value) => Object.keys(value).length > 0);

export const timetableBatchCreateSchema = z.object({
  classId: uuidSchema,
  entries: z.array(
    z.object({
      subjectId: uuidSchema,
      dayOfWeek: z.enum([
        "saturday",
        "sunday",
        "monday",
        "tuesday",
        "wednesday",
        "thursday",
        "friday",
      ]),
      startTime: timeSchema,
      endTime: timeSchema,
      room: z.string().trim().nullable().optional(),
    }),
  ).min(1).max(100),
});

export type TimetableCreate = z.output<typeof timetableCreateSchema>;
export type TimetableUpdate = z.output<typeof timetableUpdateSchema>;
export type TimetableBatchCreate = z.output<typeof timetableBatchCreateSchema>;
