import { AdminShell } from "@/components/admin-shell";
import { ClassesPage } from "@/components/classes-page";

export default function ClassesRoute() {
  return (
    <AdminShell
      title="ক্লাস ও বিষয় ব্যবস্থাপনা"
      description="শ্রেণি, শিক্ষাবর্ষ এবং শিক্ষক-সহ বিষয় বরাদ্দ পরিচালনা করুন।"
    >
      <ClassesPage />
    </AdminShell>
  );
}
