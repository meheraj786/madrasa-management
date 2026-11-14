"use client";

import { Suspense } from "react";
import { useParams } from "next/navigation";
import { AdminShell } from "@/components/admin-shell";
import { SubjectEditForm } from "@/components/subject-edit-form";

function EditSubjectInner() {
  const params = useParams<{ id: string }>();
  return (
    <AdminShell
      title="বিষয় পরিবর্তন"
      description="বিষয়ের schema-ভিত্তিক তথ্য হালনাগাদ করুন।"
    >
      <SubjectEditForm id={params.id} />
    </AdminShell>
  );
}

export default function EditSubjectRoute() {
  return (
    <Suspense
      fallback={
        <div className="grid min-h-screen place-items-center text-sm text-muted-foreground">
          তথ্য লোড হচ্ছে…
        </div>
      }
    >
      <EditSubjectInner />
    </Suspense>
  );
}
