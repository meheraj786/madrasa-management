import { z } from "zod";
import { updateSchema as makeUpdateSchema } from "../../common/crud.js";

export const timetableCreateSchema = z.object({
  classId: z.uuid(),
  subjectId: z.uuid(),
  teacherId: z.uuid(),
  dayOfWeek: z.enum([
    "saturday",
    "sunday",
    "monday",
    "tuesday",
    "wednesday",
    "thursday",
    "friday",
  ]),
  startTime: z.string().regex(/^\d{2}:\d{2}(?::\d{2})?$/),
  endTime: z.string().regex(/^\d{2}:\d{2}(?::\d{2})?$/),
  room: z.string().trim().nullable().optional(),
});
export const timetableUpdateSchema = makeUpdateSchema(timetableCreateSchema);

export const timetableBatchCreateSchema = z.object({
  classId: z.uuid(),
  entries: z.array(
    z.object({
      subjectId: z.uuid(),
      dayOfWeek: z.enum([
        "saturday",
        "sunday",
        "monday",
        "tuesday",
        "wednesday",
        "thursday",
        "friday",
      ]),
      startTime: z.string().regex(/^\d{2}:\d{2}$/),
      endTime: z.string().regex(/^\d{2}:\d{2}$/),
      room: z.string().trim().nullable().optional(),
    }),
  ).min(1).max(100),
});
