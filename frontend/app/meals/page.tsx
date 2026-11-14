import { AdminShell } from "@/components/admin-shell";
import { MealsPage } from "@/components/meals-page";

export default function MealsRoute() {
  return (
    <AdminShell
      title="খাবার ব্যবস্থাপনা"
      description="দৈনিক খাবার পরিকল্পনা এবং শিক্ষার্থীদের খাবার উপস্থিতি পরিচালনা করুন।"
    >
      <MealsPage />
    </AdminShell>
  );
}
