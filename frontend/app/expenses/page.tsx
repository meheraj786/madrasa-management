import { AdminShell } from "@/components/admin-shell";
import { ExpensesPage } from "@/components/expenses-page";

export default function ExpensesRoute() {
  return (
    <AdminShell
      title="ব্যয় ও হিসাব ব্যবস্থাপনা"
      description="প্রতিষ্ঠানের ব্যয় নথিভুক্ত করুন এবং খাতভিত্তিক হিসাব অনুসরণ করুন।"
    >
      <ExpensesPage />
    </AdminShell>
  );
}
