import { Request, Response } from "express";
import { env } from "../../config/env.js";
import { login } from "./auth.service.js";
import { changePasswordSchema, loginSchema } from "./auth.validation.js";
import { changeAdminPassword, getAdmin } from "./auth.service.js";

export const AUTH_COOKIE = "madrasa_token";

const sameSite =
  env.NODE_ENV === "production" ? ("none" as const) : ("lax" as const);

const cookieOptions = {
  httpOnly: true,
  secure: env.NODE_ENV === "production",
  sameSite,
  path: "/",
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

export const loginController = async (req: Request, res: Response) => {
  const input = loginSchema.parse(req.body);
  const result = await login(input.email, input.password);
  res.cookie(AUTH_COOKIE, result.token, cookieOptions);
  res.json({ success: true, data: { admin: result.admin } });
};

export const meController = async (req: Request, res: Response) => {
  res.json({ success: true, data: { admin: await getAdmin(req.adminId!) } });
};

export const logoutController = (_req: Request, res: Response) => {
  res.clearCookie(AUTH_COOKIE, {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite,
    path: "/",
  });
  res.status(204).end();
};

export const changePasswordController = async (req: Request, res: Response) => {
  const input = changePasswordSchema.parse(req.body);
  await changeAdminPassword(
    req.adminId!,
    input.currentPassword,
    input.newPassword,
  );
  res.json({ success: true, message: "Password changed successfully" });
};
