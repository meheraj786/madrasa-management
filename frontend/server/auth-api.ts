import type { ApiEnvelope } from "@/validators/common";
import {
  adminSchema,
  loginSchema,
  type Admin,
  changePasswordSchema,
  type ChangePasswordInput,
  type LoginInput,
} from "@/validators/auth";
import { apiClient } from "./api-client";

export const authApi = {
  async login(input: LoginInput): Promise<Admin> {
    const payload = loginSchema.parse(input);
    const { data } = await apiClient.post<ApiEnvelope<{ admin: Admin }>>(
      "/auth/login",
      payload,
    );
    return adminSchema.parse(data.data.admin);
  },
  async me(): Promise<Admin> {
    const { data } =
      await apiClient.get<ApiEnvelope<{ admin: Admin }>>("/auth/me");
    return adminSchema.parse(data.data.admin);
  },
  async logout() {
    await apiClient.post("/auth/logout");
  },
  async changePassword(input: ChangePasswordInput): Promise<void> {
    const payload = changePasswordSchema.parse(input);
    await apiClient.post("/auth/change-password", payload);
  },
};
