import { AdminShell } from "@/components/admin-shell";
import { ClassSubjectForm } from "@/components/class-subject-form";

export default function NewClassSubjectRoute() {
  return (
    <AdminShell
      title="শ্রেণিতে বিষয় বরাদ্দ"
      description="বিদ্যমান শ্রেণি, বিষয় ও শিক্ষক বেছে নিন।"
    >
      <ClassSubjectForm />
    </AdminShell>
  );
}
