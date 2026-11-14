import { AdminShell } from "@/components/admin-shell";
import { ExamsPage } from "@/components/exams-page";

export default function ExamsRoute() {
  return (
    <AdminShell
      title="পরীক্ষা ও ফলাফল ব্যবস্থাপনা"
      description="পরীক্ষা তৈরি, শিক্ষার্থীর নম্বর নথিভুক্ত এবং ফলাফল পর্যালোচনা করুন।"
    >
      <ExamsPage />
    </AdminShell>
  );
}
