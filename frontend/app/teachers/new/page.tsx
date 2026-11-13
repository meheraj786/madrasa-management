import { AdminShell } from "@/components/admin-shell";
import { TeacherForm } from "@/components/teacher-form";

export default function NewTeacherPage() {
  return (
    <AdminShell
      title="নতুন শিক্ষক যুক্ত করুন"
      description="শিক্ষক মডেলের schema-ভিত্তিক পরিচিতি, যোগাযোগ ও চাকরির তথ্য দিন।"
    >
      <TeacherForm />
    </AdminShell>
  );
}
