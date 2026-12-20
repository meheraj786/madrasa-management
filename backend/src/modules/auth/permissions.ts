import { AppError } from "../../middlewares/errorHandler.js";
import { db } from "../../prisma/db.js";

export const permissionModules = [
  "dashboard",
  "reports",
  "students",
  "teachers",
  "staff",
  "classes",
  "subjects",
  "routines",
  "exams",
  "attendance",
  "hostel",
  "meals",
  "fees",
  "donations",
  "salaries",
  "expenses",
  "imdad",
  "lifetime-members",
  "academic-years",
  "assets",
  "notices",
  "agendas",
  "library",
] as const;

export type PermissionModule = (typeof permissionModules)[number];
export type PermissionAction = "view" | "create" | "update" | "delete";

const actionFields: Record<PermissionAction, "canView" | "canCreate" | "canUpdate" | "canDelete"> = {
  view: "canView",
  create: "canCreate",
  update: "canUpdate",
  delete: "canDelete",
};

export const getAdminPermissions = async (adminId: string) =>
  db.orm.public.AdminPermission.where({ adminId }).all();

export const requirePermission =
  (module: PermissionModule) =>
  async (
    req: import("express").Request,
    _res: import("express").Response,
    next: import("express").NextFunction,
  ) => {
    try {
      const admin = await db.orm.public.Admin.first({ id: req.adminId! });
      if (!admin) throw new AppError(401, "Admin account no longer exists");
      if (admin.isSuperAdmin) {
        next();
        return;
      }

      const action: PermissionAction =
        req.method === "GET" || req.method === "HEAD"
          ? "view"
          : req.method === "POST"
            ? "create"
            : req.method === "PATCH" || req.method === "PUT"
              ? "update"
              : req.method === "DELETE"
                ? "delete"
                : "view";
      const permission = await db.orm.public.AdminPermission.where({
        adminId: admin.id,
        module,
      }).first();
      if (!permission?.[actionFields[action]]) {
        throw new AppError(
          403,
          `এই মডিউলে ${action} করার অনুমতি নেই (${module})`,
        );
      }
      next();
    } catch (error) {
      next(error);
    }
  };

export const requireSuperAdmin = async (
  req: import("express").Request,
  _res: import("express").Response,
  next: import("express").NextFunction,
) => {
  try {
    const admin = await db.orm.public.Admin.first({ id: req.adminId! });
    if (!admin) throw new AppError(401, "Admin account no longer exists");
    if (!admin.isSuperAdmin) {
      throw new AppError(403, "শুধু প্রধান অ্যাডমিন এই কাজ করতে পারবেন");
    }
    next();
  } catch (error) {
    next(error);
  }
};
