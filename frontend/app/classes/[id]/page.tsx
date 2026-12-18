"use client";

import { Suspense } from "react";
import { useParams } from "next/navigation";
import { AdminShell } from "@/components/admin-shell";
import { ClassDetailPage } from "@/components/class-detail-page";

function ClassDetailRouteInner() {
  const params = useParams<{ id: string }>();
  return (
    <AdminShell
      title="শ্রেণির বিস্তারিত"
      description="শিক্ষার্থী, শিক্ষক, রুটিন, পরীক্ষা ও ফলাফল দেখুন।"
    >
      <ClassDetailPage id={params.id} />
    </AdminShell>
  );
}

export default function ClassDetailRoute() {
  return (
    <Suspense
      fallback={
        <div className="grid min-h-screen place-items-center text-sm text-muted-foreground">
          তথ্য লোড হচ্ছে…
        </div>
      }
    >
      <ClassDetailRouteInner />
    </Suspense>
  );
}
