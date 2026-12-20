import { AdminShell } from "@/components/admin-shell";
import { ActivityLogsPage } from "@/components/activity-logs-page";

export default function ActivityLogsRoute() {
  return (
    <AdminShell
      title="কার্যক্রম লগ"
      description="সফল CRUD কার্যক্রমের সময় ও অ্যাডমিনভিত্তিক নিরাপদ রেকর্ড।"
    >
      <ActivityLogsPage />
    </AdminShell>
  );
}
