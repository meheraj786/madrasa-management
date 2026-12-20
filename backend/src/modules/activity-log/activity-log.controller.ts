import type { Request, Response } from "express";
import { z } from "zod";
import { listActivityLogs } from "./activity-log.service.js";

const listQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(25),
});

export const activityLogListController = async (
  req: Request,
  res: Response,
) => {
  const { page, limit } = listQuerySchema.parse(req.query);
  res.json({ success: true, ...(await listActivityLogs(page, limit)) });
};
