import { AdminShell } from "@/components/admin-shell";
import { AttendancePage } from "@/components/attendance-page";

export default function AttendanceRoute() {
  return (
    <AdminShell
      title="হাজিরা ও উপস্থিতি ব্যবস্থাপনা"
      description="দৈনিক শিক্ষার্থী ও শিক্ষক উপস্থিতি নথিভুক্ত, সম্পাদনা এবং পর্যালোচনা করুন।"
    >
      <AttendancePage />
    </AdminShell>
  );
}
