import { AdminShell } from "@/components/admin-shell";
import { AssetsPage } from "@/components/assets-page";

export default function AssetsRoute() {
  return (
    <AdminShell
      title="সম্পদ ব্যবস্থাপনা"
      description="মাদরাসার সম্পদ, ব্যবহারযোগ্যতা এবং সংরক্ষণের স্থান নথিভুক্ত করুন।"
    >
      <AssetsPage />
    </AdminShell>
  );
}
