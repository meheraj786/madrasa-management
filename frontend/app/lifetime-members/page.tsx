import { AdminShell } from "@/components/admin-shell";
import { LifetimeMembersPage } from "@/components/lifetime-members-page";

export default function LifetimeMembersRoute() {
  return (
    <AdminShell
      title="আজীবন সদস্য"
      description="সদস্য নিবন্ধন, বার্ষিক minimum চাঁদা এবং মাসভিত্তিক আদায়ের হিসাব রাখুন।"
    >
      <LifetimeMembersPage />
    </AdminShell>
  );
}
