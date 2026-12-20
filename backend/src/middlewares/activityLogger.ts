import type { NextFunction, Request, Response } from "express";
import { db } from "../prisma/db.js";

type ActivityAction = "create" | "update" | "delete";

const recordIdPattern =
  /[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}/i;

const actionForMethod = (method: string): ActivityAction | null => {
  if (method === "POST") return "create";
  if (method === "PATCH" || method === "PUT") return "update";
  if (method === "DELETE") return "delete";
  return null;
};

export const activityLogger = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const action = actionForMethod(req.method);
  const path = req.originalUrl.split("?")[0] ?? "";
  const segments = path.split("/").filter(Boolean);
  const apiModule = segments[0] === "api" ? segments[1] : undefined;

  if (
    !action ||
    !apiModule ||
    apiModule === "activity-logs" ||
    (apiModule === "auth" && segments[2] !== "admins")
  ) {
    next();
    return;
  }

  const recordId = path.match(recordIdPattern)?.[0] ?? null;
  res.once("finish", () => {
    const actorId = req.adminId;
    if (res.statusCode < 200 || res.statusCode >= 300 || !actorId) return;

    void (async () => {
      const admin = await db.orm.public.Admin.first({ id: actorId });
      if (!admin) {
        throw new Error("Cannot write activity log: actor account was not found");
      }

      await db.orm.public.ActivityLog.create({
        adminId: admin.id,
        actorName: admin.name,
        module: apiModule === "auth" ? "admins" : apiModule,
        action,
        recordId,
      });
    })().catch((error: unknown) => {
      console.error("Failed to persist activity log:", error);
    });
  });

  next();
};
