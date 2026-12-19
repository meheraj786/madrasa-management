"use client";

import { Suspense } from "react";
import { useParams } from "next/navigation";
import { AdminShell } from "@/components/admin-shell";
import { LifetimeMemberDetailPage } from "@/components/lifetime-member-detail-page";

function LifetimeMemberDetailRouteInner() {
  const params = useParams<{ id: string }>();
  return (
    <AdminShell
      title="আজীবন সদস্যের বিস্তারিত"
      description="সদস্যের পরিচিতি এবং সাম্প্রতিক চাঁদা সংগ্রহের লেনদেন।"
    >
      <LifetimeMemberDetailPage id={params.id} />
    </AdminShell>
  );
}

export default function LifetimeMemberDetailRoute() {
  return (
    <Suspense
      fallback={
        <div className="grid min-h-screen place-items-center text-sm text-muted-foreground">
          সদস্যের তথ্য লোড হচ্ছে…
        </div>
      }
    >
      <LifetimeMemberDetailRouteInner />
    </Suspense>
  );
}
