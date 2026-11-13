import { z } from "zod";

export const dashboardSummarySchema = z.object({
  students: z.number(),
  teachers: z.number(),
  classes: z.number(),
  pendingFees: z.number(),
  donations: z.number(),
  expenses: z.number(),
});

export type DashboardSummary = z.output<typeof dashboardSummarySchema>;
