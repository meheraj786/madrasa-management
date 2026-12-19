import { AdminShell } from "@/components/admin-shell";
import { ReportPage } from "@/components/report-page";

export default function ReportsRoute() {
  return (
    <AdminShell
      title="রিপোর্ট"
      description="মাদরাসার জনবল, শিক্ষা কার্যক্রম, উপস্থিতি, সংগ্রহ, বেতন, ইমদাদ ও আয়-ব্যয়ের সামগ্রিক চিত্র দেখুন।"
    >
      <ReportPage />
    </AdminShell>
  );
}
