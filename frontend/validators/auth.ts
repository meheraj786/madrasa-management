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

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "বর্তমান পাসওয়ার্ড দিন"),
    newPassword: z
      .string()
      .min(12, "নতুন পাসওয়ার্ড কমপক্ষে ১২ অক্ষরের হতে হবে"),
    confirmPassword: z.string().min(1, "নতুন পাসওয়ার্ডটি আবার দিন"),
  })
  .refine((value) => value.newPassword === value.confirmPassword, {
    path: ["confirmPassword"],
    message: "পাসওয়ার্ড দুটি মিলছে না",
  })
  .refine((value) => value.currentPassword !== value.newPassword, {
    path: ["newPassword"],
    message: "নতুন পাসওয়ার্ডটি বর্তমান পাসওয়ার্ডের থেকে ভিন্ন হতে হবে",
  });

export type LoginInput = z.output<typeof loginSchema>;
export type Admin = z.output<typeof adminSchema>;
export type ChangePasswordInput = z.output<typeof changePasswordSchema>;
