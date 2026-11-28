import { AdminShell } from "@/components/admin-shell";
import { LibraryPage } from "@/components/library-page";

export default function LibraryRoute() {
  return (
    <AdminShell
      title="লাইব্রেরি ব্যবস্থাপনা"
      description="বইয়ের বিভাগ, সংগ্রহের তারিখ এবং সচল-নিষ্ক্রিয় কপির হিসাব রাখুন।"
    >
      <LibraryPage />
    </AdminShell>
  );
}
