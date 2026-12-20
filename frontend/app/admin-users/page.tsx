"use client";

import { AdminShell } from "@/components/admin-shell";
import { AdminUsersPage } from "@/components/admin-users-page";

export default function AdminUsersRoute() {
  return (
    <AdminShell
      title="অ্যাডমিন ব্যবহারকারী"
      description="অ্যাডমিন অ্যাকাউন্ট তৈরি এবং মডিউলভিত্তিক অনুমতি নির্ধারণ করুন।"
    >
      <AdminUsersPage />
    </AdminShell>
  );
}
