import { z } from "zod";
import { dateTimeSchema } from "./common";

export const loginSchema = z.object({
  email: z.email().trim().toLowerCase(),
  password: z.string().min(1),
});

export const adminSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  email: z.email(),
  phone: z.string(),
  createdAt: dateTimeSchema,
});

export type LoginInput = z.output<typeof loginSchema>;
export type Admin = z.output<typeof adminSchema>;
