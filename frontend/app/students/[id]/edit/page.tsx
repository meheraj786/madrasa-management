"use client";

import { Suspense } from "react";
import { useParams } from "next/navigation";
import { AdminShell } from "@/components/admin-shell";
import { StudentEditForm } from "@/components/student-edit-form";

function EditStudentRouteInner() {
  const params = useParams<{ id: string }>();
  return (
    <AdminShell
      title="শিক্ষার্থীর তথ্য পরিবর্তন"
      description="শিক্ষার্থীর schema-ভিত্তিক তথ্য হালনাগাদ করুন।"
    >
      <StudentEditForm id={params.id} />
    </AdminShell>
  );
}

export default function EditStudentRoute() {
  return (
    <Suspense
      fallback={
        <div className="grid min-h-screen place-items-center text-sm text-muted-foreground">
          তথ্য লোড হচ্ছে…
        </div>
      }
    >
      <EditStudentRouteInner />
    </Suspense>
  );
}
