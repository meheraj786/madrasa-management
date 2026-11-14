import { AdminShell } from "@/components/admin-shell";
import { NoticesPage } from "@/components/notices-page";

export default function NoticesRoute() {
  return (
    <AdminShell
      title="নোটিশ ব্যবস্থাপনা"
      description="শিক্ষার্থী, শিক্ষক, স্টাফ ও আবাসিকদের জন্য নোটিশ প্রকাশ ও পরিচালনা করুন।"
    >
      <NoticesPage />
    </AdminShell>
  );
}
