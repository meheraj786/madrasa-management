import type {
  ApiEnvelope,
  PaginatedData,
  Pagination,
} from "@/validators/common";
import {
  activityLogSchema,
  type ActivityLog,
} from "@/validators/activity-log";
import { apiClient } from "./api-client";

export const activityLogApi = {
  async list(page: number, limit = 25): Promise<PaginatedData<ActivityLog>> {
    const { data } = await apiClient.get<
      ApiEnvelope<ActivityLog[]> & { pagination: Pagination }
    >("/activity-logs", { params: { page, limit } });
    return {
      data: data.data.map((record) => activityLogSchema.parse(record)),
      pagination: data.pagination,
    };
  },
};
