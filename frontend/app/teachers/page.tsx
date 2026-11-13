import { AdminShell } from "@/components/admin-shell";
import { TeachersPage } from "@/components/teachers-page";

export default function TeachersRoute() {
  return (
    <AdminShell
      title="শিক্ষক মণ্ডলী"
      description="শিক্ষকদের পরিচিতি, দায়িত্ব, বেতন ও সক্রিয় অবস্থা পরিচালনা করুন।"
    >
      <TeachersPage />
    </AdminShell>
  );
}
