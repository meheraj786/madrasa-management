import { AdminShell } from "@/components/admin-shell";
import { ClassForm } from "@/components/class-form";

export default function NewClassRoute() {
  return (
    <AdminShell
      title="নতুন শ্রেণি"
      description="নাম, সেকশন, শিফট এবং শিক্ষাবর্ষ দিন।"
    >
      <ClassForm />
    </AdminShell>
  );
}
