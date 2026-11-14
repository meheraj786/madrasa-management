"use client";

import { Suspense } from "react";
import { useParams } from "next/navigation";
import { AdminShell } from "@/components/admin-shell";
import { HostelRoomEditForm } from "@/components/hostel-room-edit-form";

function EditHostelRoomInner() {
  const params = useParams<{ id: string }>();
  return (
    <AdminShell
      title="হোস্টেল কক্ষ পরিবর্তন"
      description="কক্ষের schema-ভিত্তিক তথ্য হালনাগাদ করুন।"
    >
      <HostelRoomEditForm id={params.id} />
    </AdminShell>
  );
}

export default function EditHostelRoomRoute() {
  return (
    <Suspense
      fallback={
        <div className="grid min-h-screen place-items-center text-sm text-muted-foreground">
          কক্ষের তথ্য লোড হচ্ছে…
        </div>
      }
    >
      <EditHostelRoomInner />
    </Suspense>
  );
}
