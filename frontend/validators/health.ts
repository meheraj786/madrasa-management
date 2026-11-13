import { z } from "zod";
import { dateTimeSchema } from "./common";

export const healthResponseSchema = z.object({
  message: z.string(),
  timestamp: dateTimeSchema,
});

export type HealthResponse = z.output<typeof healthResponseSchema>;
