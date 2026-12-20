"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { Admin } from "@/validators/auth";
import {
  canAdminPerform,
  type AdminAction,
  type AdminModule,
} from "@/lib/admin-permissions";

export const AdminPermissionContext = createContext<{
  admin: Admin;
  module: AdminModule | null;
} | null>(null);

export function AdminPermissionProvider({
  admin,
  module,
  children,
}: {
  admin: Admin;
  module: AdminModule | null;
  children: ReactNode;
}) {
  return (
    <AdminPermissionContext.Provider value={{ admin, module }}>
      {children}
    </AdminPermissionContext.Provider>
  );
}

export function useAdminPermission(action: AdminAction) {
  const context = useContext(AdminPermissionContext);
  if (!context?.module) return true;
  return canAdminPerform(context.admin, context.module, action);
}
