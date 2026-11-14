import { AdminShell } from "@/components/admin-shell";
import { SubjectsPage } from "@/components/subjects-page";

export default function SubjectsRoute() {
  return (
    <AdminShell
      title="বিষয় তালিকা"
      description="সাধারণ, ইসলামি এবং হিফজ বিষয় পরিচালনা করুন।"
    >
      <SubjectsPage />
    </AdminShell>
  );
}
