"use client";

import { Suspense } from "react";
import { useParams } from "next/navigation";
import { AdminShell } from "@/components/admin-shell";
import { TeacherDetailPage } from "@/components/teacher-detail-page";

function TeacherDetailRouteInner() {
  const params = useParams<{ id: string }>();
  return (
    <AdminShell
      title="শিক্ষক বিস্তারিত"
      description="শিক্ষকের পরিচিতি এবং শ্রেণি-ভিত্তিক বিষয় বরাদ্দ।"
    >
      <TeacherDetailPage id={params.id} />
    </AdminShell>
  );
}

export default function TeacherDetailRoute() {
  return (
    <Suspense
      fallback={
        <div className="grid min-h-screen place-items-center text-sm text-muted-foreground">
          শিক্ষকের তথ্য লোড হচ্ছে…
        </div>
      }
    >
      <TeacherDetailRouteInner />
    </Suspense>
  );
}
