import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { AppError } from "../../middlewares/errorHandler.js";
import { db } from "../../prisma/db.js";
import { env } from "../../config/env.js";
import {
  getAdminPermissions,
  permissionModules,
} from "./permissions.js";
import {
  createAdminSchema,
  updateAdminSchema,
} from "./auth.validation.js";

export const login = async (email: string, password: string) => {
  const admin = await db.orm.public.Admin.first({ email });
  if (!admin || !(await bcrypt.compare(password, admin.password))) {
    throw new AppError(401, "Invalid email or password");
  }

  const token = jwt.sign({ sub: admin.id }, env.JWT_SECRET, {
    expiresIn: "7d",
  });
  const { password: _password, ...safeAdmin } = admin;
  return {
    token,
    admin: {
      ...safeAdmin,
      permissions: await getAdminPermissions(admin.id),
    },
  };
};

export const getAdmin = async (id: string) => {
  const admin = await db.orm.public.Admin.first({ id });
  if (!admin) throw new AppError(401, "Admin account no longer exists");
  const { password: _password, ...safeAdmin } = admin;
  return { ...safeAdmin, permissions: await getAdminPermissions(admin.id) };
};

export const listAdmins = async () => {
  const admins = await db.orm.public.Admin.all();
  return Promise.all(
    admins.map(async ({ password: _password, ...admin }) => ({
      ...admin,
      permissions: await getAdminPermissions(admin.id),
    })),
  );
};

export const createAdmin = async (rawInput: Record<string, unknown>) => {
  const input = createAdminSchema.parse(rawInput);
  if (new Set(input.permissions.map((item) => item.module)).size !== input.permissions.length) {
    throw new AppError(400, "একই মডিউলের permission একাধিকবার দেওয়া যাবে না");
  }
  if (await db.orm.public.Admin.first({ email: input.email })) {
    throw new AppError(409, "এই ইমেইল দিয়ে অ্যাকাউন্ট আগে থেকেই আছে");
  }

  const permissions = new Map(
    input.permissions.map((permission) => [permission.module, permission]),
  );
  return db.transaction(async (tx) => {
    const admin = await tx.orm.public.Admin.create({
      name: input.name,
      email: input.email,
      password: await bcrypt.hash(input.password, 12),
      phone: "",
      isSuperAdmin: false,
    });
    const savedPermissions = [];
    for (const module of permissionModules) {
      const permission = permissions.get(module);
      if (!permission) continue;
      savedPermissions.push(
        await tx.orm.public.AdminPermission.create({
          adminId: admin.id,
          ...permission,
        }),
      );
    }
    const { password: _password, ...safeAdmin } = admin;
    return { ...safeAdmin, permissions: savedPermissions };
  });
};

export const updateAdmin = async (
  id: string,
  rawInput: Record<string, unknown>,
) => {
  const input = updateAdminSchema.parse(rawInput);
  if (new Set(input.permissions.map((item) => item.module)).size !== input.permissions.length) {
    throw new AppError(400, "একই মডিউলের permission একাধিকবার দেওয়া যাবে না");
  }
  const admin = await db.orm.public.Admin.first({ id });
  if (!admin) throw new AppError(404, "অ্যাডমিন অ্যাকাউন্ট পাওয়া যায়নি");
  if (admin.isSuperAdmin) {
    throw new AppError(400, "প্রধান অ্যাডমিন অ্যাকাউন্ট সম্পাদনা করা যাবে না");
  }
  const existingEmail = await db.orm.public.Admin.first({
    email: input.email,
  });
  if (existingEmail && existingEmail.id !== id) {
    throw new AppError(409, "এই ইমেইল দিয়ে অ্যাকাউন্ট আগে থেকেই আছে");
  }

  const permissions = new Map(
    input.permissions.map((permission) => [permission.module, permission]),
  );
  return db.transaction(async (tx) => {
    const updatedAdmin = await tx.orm.public.Admin.where({ id }).update({
      name: input.name,
      email: input.email,
    });
    if (!updatedAdmin) {
      throw new AppError(404, "অ্যাডমিন অ্যাকাউন্ট পাওয়া যায়নি");
    }
    const existingPermissions = await tx.orm.public.AdminPermission.where({
      adminId: id,
    }).all();
    const savedPermissions = [];
    for (const module of permissionModules) {
      const permission = permissions.get(module);
      if (!permission) continue;
      const existing = existingPermissions.find(
        (item) => item.module === module,
      );
      if (existing) {
        savedPermissions.push(
          await tx.orm.public.AdminPermission.where({ id: existing.id }).update(
            permission,
          ),
        );
      } else {
        savedPermissions.push(
          await tx.orm.public.AdminPermission.create({
            adminId: id,
            ...permission,
          }),
        );
      }
    }
    for (const existing of existingPermissions) {
      const existingModule = permissionModules.find(
        (module) => module === existing.module,
      );
      if (!existingModule || !permissions.has(existingModule)) {
        await tx.orm.public.AdminPermission.where({
          id: existing.id,
        }).delete();
      }
    }
    const { password: _password, ...safeAdmin } = updatedAdmin;
    return { ...safeAdmin, permissions: savedPermissions };
  });
};

export const deleteAdmin = async (id: string, actorId: string) => {
  if (id === actorId) {
    throw new AppError(400, "নিজের অ্যাডমিন অ্যাকাউন্ট মুছে ফেলা যাবে না");
  }
  const admin = await db.orm.public.Admin.first({ id });
  if (!admin) throw new AppError(404, "অ্যাডমিন অ্যাকাউন্ট পাওয়া যায়নি");
  if (admin.isSuperAdmin) {
    throw new AppError(400, "প্রধান অ্যাডমিন অ্যাকাউন্ট মুছে ফেলা যাবে না");
  }
  const comments = await db.orm.public.AgendaComment.where({
    adminId: id,
  }).all();
  if (comments.length > 0) {
    throw new AppError(
      409,
      "এই অ্যাডমিনের agenda মন্তব্য রয়েছে, তাই অ্যাকাউন্টটি মুছে ফেলা যাচ্ছে না",
    );
  }
  await db.orm.public.Admin.where({ id }).delete();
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
