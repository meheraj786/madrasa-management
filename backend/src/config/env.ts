import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z
  .object({
    NODE_ENV: z
      .enum(["development", "production", "test"])
      .default("development"),
    PORT: z.coerce.number().default(5000),
    CORS_ORIGIN: z.string().default("http://localhost:3000"),
    JWT_SECRET: z
      .string()
      .min(32)
      .default("local-dev-jwt-secret-change-me-32chars"),
  })
  .superRefine((values, context) => {
    if (
      values.NODE_ENV === "production" &&
      values.JWT_SECRET === "local-dev-jwt-secret-change-me-32chars"
    ) {
      context.addIssue({
        code: "custom",
        path: ["JWT_SECRET"],
        message: "JWT_SECRET must be set to a private value in production",
      });
    }
  });

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  console.error(
    "❌ Invalid environment variables:",
    parsedEnv.error.flatten().fieldErrors,
  );
  process.exit(1);
}

export const env = parsedEnv.data;
