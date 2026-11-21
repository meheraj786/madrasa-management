import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { AppError } from "../../middlewares/errorHandler.js";
import { db } from "../../prisma/db.js";
import { env } from "../../config/env.js";

export const login = async (email: string, password: string) => {
  const admin = await db.orm.public.Admin.first({ email });
  if (!admin || !(await bcrypt.compare(password, admin.password))) {
    throw new AppError(401, "Invalid email or password");
  }

  const token = jwt.sign({ sub: admin.id }, env.JWT_SECRET, {
    expiresIn: "7d",
  });
  const { password: _password, ...safeAdmin } = admin;
  return { token, admin: safeAdmin };
};

export const getAdmin = async (id: string) => {
  const admin = await db.orm.public.Admin.first({ id });
  if (!admin) throw new AppError(401, "Admin account no longer exists");
  const { password: _password, ...safeAdmin } = admin;
  return safeAdmin;
};

export const changeAdminPassword = async (
  id: string,
  currentPassword: string,
  newPassword: string,
) => {
  const admin = await db.orm.public.Admin.first({ id });
  if (!admin) throw new AppError(401, "Admin account no longer exists");
  if (!(await bcrypt.compare(currentPassword, admin.password))) {
    throw new AppError(400, "Current password is incorrect");
  }

  await db.orm.public.Admin.where({ id }).update({
    password: await bcrypt.hash(newPassword, 12),
  });
};
