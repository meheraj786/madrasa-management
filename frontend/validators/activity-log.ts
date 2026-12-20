import { z } from "zod";
import { dateTimeSchema, uuidSchema } from "./common";

export const activityLogSchema = z.object({
  id: uuidSchema,
  adminId: uuidSchema.nullable(),
  actorName: z.string(),
  module: z.string(),
  action: z.enum(["create", "update", "delete"]),
  recordId: uuidSchema.nullable(),
  createdAt: dateTimeSchema,
});

export type ActivityLog = z.output<typeof activityLogSchema>;
