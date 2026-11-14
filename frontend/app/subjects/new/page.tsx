import { AdminShell } from "@/components/admin-shell";
import { SubjectForm } from "@/components/subject-form";

export default function NewSubjectRoute() {
  return (
    <AdminShell
      title="নতুন বিষয়"
      description="বিষয়ের নাম, কোড এবং ধরন নথিভুক্ত করুন।"
    >
      <SubjectForm />
    </AdminShell>
  );
}
