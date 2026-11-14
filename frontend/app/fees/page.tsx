import { AdminShell } from "@/components/admin-shell";
import { FeesPage } from "@/components/fees-page";

export default function FeesRoute() {
  return (
    <AdminShell
      title="ফি ও পেমেন্ট ব্যবস্থাপনা"
      description="শিক্ষার্থীদের ফি নির্ধারণ, বকেয়া অনুসরণ এবং পেমেন্টের হিসাব পরিচালনা করুন।"
    >
      <FeesPage />
    </AdminShell>
  );
}
