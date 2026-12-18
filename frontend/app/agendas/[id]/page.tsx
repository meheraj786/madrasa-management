"use client";

import { Suspense } from "react";
import { useParams } from "next/navigation";
import { AdminShell } from "@/components/admin-shell";
import { AgendaDetailPage } from "@/components/agenda-detail-page";

function AgendaDetailRouteInner() {
  const params = useParams<{ id: string }>();
  return (
    <AdminShell
      title="Agenda বিস্তারিত"
      description="সিদ্ধান্ত, অগ্রগতি ও মন্তব্য দেখুন।"
    >
      <AgendaDetailPage id={params.id} />
    </AdminShell>
  );
}

export default function AgendaDetailRoute() {
  return (
    <Suspense
      fallback={
        <div className="grid min-h-screen place-items-center text-sm text-muted-foreground">
          তথ্য লোড হচ্ছে…
        </div>
      }
    >
      <AgendaDetailRouteInner />
    </Suspense>
  );
}
