import { AdminShell } from "@/components/admin-shell";
import { ImdadPage } from "@/components/imdad-page";

export default function ImdadRoute() {
  return (
    <AdminShell
      title="ইমদাদী তলাবা"
      description="ইমদাদী ছাত্র, মাসিক বাজেট, প্রাপ্তি ও অতিরিক্ত খরচের হিসাব রাখুন।"
    >
      <ImdadPage />
    </AdminShell>
  );
}
