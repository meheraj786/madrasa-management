import { AdminShell } from "@/components/admin-shell";
import { MealsPage } from "@/components/meals-page";

export default function MealsRoute() {
  return (
    <AdminShell
      title="খাবার ব্যবস্থাপনা"
      description="আবাসিক শিক্ষার্থীদের তারিখ ও শ্রেণিভিত্তিক খাবার হাজিরা নথিভুক্ত করুন।"
    >
      <MealsPage />
    </AdminShell>
  );
}
