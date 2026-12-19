import { AdminShell } from "@/components/admin-shell";
import { StaffPage } from "@/components/staff-page";

export default function StaffRoute() {
  return (
    <AdminShell
      title="স্টাফ ও কর্মচারী"
      description="কর্মচারীদের তথ্য, দায়িত্ব ও মাসিক বেতন পরিচালনা করুন।"
    >
      <StaffPage />
    </AdminShell>
  );
}
