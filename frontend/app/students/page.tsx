import { AdminShell } from "@/components/admin-shell";
import { StudentsPage } from "@/components/students-page";

export default function StudentsRoute() {
  return (
    <AdminShell
      title="ছাত্র ব্যবস্থাপনা"
      description="শিক্ষার্থীদের তথ্য, শ্রেণি, আবাসন ও ভর্তি রেকর্ড পরিচালনা করুন।"
    >
      <StudentsPage />
    </AdminShell>
  );
}
