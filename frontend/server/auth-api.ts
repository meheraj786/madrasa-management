import type { ApiEnvelope } from "@/validators/common";
import {
  adminSchema,
  createAdminSchema,
  updateAdminSchema,
  loginSchema,
  type Admin,
  type CreateAdminInput,
  type UpdateAdminInput,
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
  async listAdmins(): Promise<Admin[]> {
    const { data } =
      await apiClient.get<ApiEnvelope<unknown[]>>("/auth/admins");
    return data.data.map((item) => adminSchema.parse(item));
  },
  async createAdmin(input: CreateAdminInput): Promise<Admin> {
    const payload = createAdminSchema.parse(input);
    const { data } = await apiClient.post<ApiEnvelope<{ admin: unknown }>>(
      "/auth/admins",
      payload,
    );
    return adminSchema.parse(data.data.admin);
  },
  async updateAdmin(id: string, input: UpdateAdminInput): Promise<Admin> {
    const payload = updateAdminSchema.parse(input);
    const { data } = await apiClient.patch<ApiEnvelope<{ admin: unknown }>>(
      `/auth/admins/${id}`,
      payload,
    );
    return adminSchema.parse(data.data.admin);
  },
  async deleteAdmin(id: string): Promise<void> {
    await apiClient.delete(`/auth/admins/${id}`);
  },
};
