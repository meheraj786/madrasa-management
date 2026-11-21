import { Request, Response } from "express";
import { getDashboardSummary } from "./dashboard.service.js";

export const dashboardController = async (_req: Request, res: Response) => {
  res.json({ success: true, data: await getDashboardSummary() });
};
