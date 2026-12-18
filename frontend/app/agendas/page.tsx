import { AdminShell } from "@/components/admin-shell";
import { AgendasPage } from "@/components/agendas-page";

export default function AgendasRoute() {
  return (
    <AdminShell
      title="Agenda ব্যবস্থাপনা"
      description="আলোচ্য বিষয়, সিদ্ধান্ত, অগ্রাধিকার ও কাজের সময়সীমা পরিচালনা করুন।"
    >
      <AgendasPage />
    </AdminShell>
  );
}
