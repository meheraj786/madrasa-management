import { AdminShell } from "@/components/admin-shell";
import { StudentForm } from "@/components/student-form";

export default function NewStudentPage() {
  return (
    <AdminShell
      title="নতুন ছাত্র ভর্তি"
      description="শিক্ষার্থী, শ্রেণি এবং অভিভাবকের প্রয়োজনীয় তথ্য নথিভুক্ত করুন।"
    >
      <StudentForm />
    </AdminShell>
  );
}
