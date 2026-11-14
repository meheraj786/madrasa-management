import { AdminShell } from "@/components/admin-shell";
import { RoutinesPage } from "@/components/routines-page";

export default function RoutinesRoute() {
  return (
    <AdminShell
      title="ক্লাস রুটিন ব্যবস্থাপনা"
      description="শিক্ষাবর্ষ ও শ্রেণিভিত্তিক সাপ্তাহিক পাঠসূচি পরিকল্পনা করুন।"
    >
      <RoutinesPage />
    </AdminShell>
  );
}
