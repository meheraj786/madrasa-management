import { AdminShell } from "@/components/admin-shell";
import { AcademicYearsPage } from "@/components/academic-years-page";

export default function AcademicYearsRoute() {
  return (
    <AdminShell
      title="শিক্ষাবর্ষ"
      description="শিক্ষাবর্ষ যোগ করুন এবং বর্তমান শিক্ষাবর্ষ নির্ধারণ করুন।"
    >
      <AcademicYearsPage />
    </AdminShell>
  );
}
