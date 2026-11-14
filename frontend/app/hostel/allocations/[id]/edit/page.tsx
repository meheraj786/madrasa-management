"use client";

import { Suspense } from "react";
import { useParams } from "next/navigation";
import { AdminShell } from "@/components/admin-shell";
import { HostelAllocationEditForm } from "@/components/hostel-allocation-edit-form";

function EditHostelAllocationInner() {
  const params = useParams<{ id: string }>();
  return (
    <AdminShell
      title="আবাসিক বরাদ্দ পরিবর্তন"
      description="শিক্ষার্থী, কক্ষ ও বরাদ্দের schema-ভিত্তিক তথ্য হালনাগাদ করুন।"
    >
      <HostelAllocationEditForm id={params.id} />
    </AdminShell>
  );
}

export default function EditHostelAllocationRoute() {
  return (
    <Suspense
      fallback={
        <div className="grid min-h-screen place-items-center text-sm text-muted-foreground">
          বরাদ্দের তথ্য লোড হচ্ছে…
        </div>
      }
    >
      <EditHostelAllocationInner />
    </Suspense>
  );
}
