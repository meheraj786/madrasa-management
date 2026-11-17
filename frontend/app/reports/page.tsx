import { AdminShell } from "@/components/admin-shell";
import { ReportPage } from "@/components/report-page";

export default function ReportsRoute() {
  return (
    <AdminShell
      title="Report page"
      description="দিন, সপ্তাহ, মাস বা নির্দিষ্ট সময়ের আয়-ব্যয়ের পূর্ণ হিসাব দেখুন।"
    >
      <ReportPage />
    </AdminShell>
  );
}
