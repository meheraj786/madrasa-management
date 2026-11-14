"use client";

import { Suspense } from "react";
import { useParams } from "next/navigation";
import { AdminShell } from "@/components/admin-shell";
import { ClassEditForm } from "@/components/class-edit-form";

function EditClassInner() {
  const params = useParams<{ id: string }>();
  return (
    <AdminShell
      title="শ্রেণি পরিবর্তন"
      description="শ্রেণির schema-ভিত্তিক তথ্য হালনাগাদ করুন।"
    >
      <ClassEditForm id={params.id} />
    </AdminShell>
  );
}

export default function EditClassRoute() {
  return (
    <Suspense
      fallback={
        <div className="grid min-h-screen place-items-center text-sm text-muted-foreground">
          তথ্য লোড হচ্ছে…
        </div>
      }
    >
      <EditClassInner />
    </Suspense>
  );
}
