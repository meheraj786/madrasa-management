import { AdminShell } from "@/components/admin-shell";
import { SalariesPage } from "@/components/salaries-page";

export default function SalariesRoute() {
  return (
    <AdminShell
      title="বেতন ব্যবস্থাপনা"
      description="শিক্ষক ও কর্মচারীর মাসিক বেতন, পরিশোধ, বাকি ও ভাউচার পরিচালনা করুন।"
    >
      <SalariesPage />
    </AdminShell>
  );
}
