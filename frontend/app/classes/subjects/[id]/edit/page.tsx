"use client";

import { Suspense } from "react";
import { useParams } from "next/navigation";
import { AdminShell } from "@/components/admin-shell";
import { ClassSubjectEditForm } from "@/components/class-subject-edit-form";

function EditClassSubjectInner() {
  const params = useParams<{ id: string }>();
  return (
    <AdminShell
      title="বিষয় বরাদ্দ পরিবর্তন"
      description="শ্রেণি, বিষয় বা দায়িত্বপ্রাপ্ত শিক্ষক হালনাগাদ করুন।"
    >
      <ClassSubjectEditForm id={params.id} />
    </AdminShell>
  );
}

export default function EditClassSubjectRoute() {
  return (
    <Suspense
      fallback={
        <div className="grid min-h-screen place-items-center text-sm text-muted-foreground">
          তথ্য লোড হচ্ছে…
        </div>
      }
    >
      <EditClassSubjectInner />
    </Suspense>
  );
}
