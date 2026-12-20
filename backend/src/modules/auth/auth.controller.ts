import { Request, Response } from "express";
import { env } from "../../config/env.js";
import { AppError } from "../../middlewares/errorHandler.js";
import {
  createAdmin,
  deleteAdmin,
  getAdmin,
  listAdmins,
  login,
  updateAdmin,
} from "./auth.service.js";
import { changePasswordSchema, loginSchema } from "./auth.validation.js";
import { changeAdminPassword } from "./auth.service.js";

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

export const adminListController = async (_req: Request, res: Response) => {
  res.json({ success: true, data: await listAdmins() });
};

export const adminCreateController = async (req: Request, res: Response) => {
  const admin = await createAdmin(req.body);
  res.status(201).json({ success: true, data: { admin } });
};

export const adminUpdateController = async (req: Request, res: Response) => {
  const id = req.params.id;
  if (typeof id !== "string") {
    throw new AppError(400, "অ্যাডমিন আইডি সঠিক নয়");
  }
  const admin = await updateAdmin(id, req.body);
  res.json({ success: true, data: { admin } });
};

export const adminDeleteController = async (req: Request, res: Response) => {
  const id = req.params.id;
  if (typeof id !== "string") {
    throw new AppError(400, "অ্যাডমিন আইডি সঠিক নয়");
  }
  await deleteAdmin(id, req.adminId!);
  res.status(204).end();
};
