import { AdminShell } from "@/components/admin-shell";
import { DonationsPage } from "@/components/donations-page";

export default function DonationsRoute() {
  return (
    <AdminShell
      title="অনুদান ব্যবস্থাপনা"
      description="দাতার তথ্য, অনুদানের ধরন এবং প্রাপ্তির হিসাব নথিভুক্ত করুন।"
    >
      <DonationsPage />
    </AdminShell>
  );
}
