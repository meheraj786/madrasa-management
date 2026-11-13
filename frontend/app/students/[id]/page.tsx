"use client";

import { Suspense } from "react";
import { useParams } from "next/navigation";
import { AdminShell } from "@/components/admin-shell";
import { StudentProfilePage } from "@/components/student-profile-page";

function StudentProfileRouteInner() {
  const params = useParams<{ id: string }>();
  return (
    <AdminShell
      title="শিক্ষার্থী প্রোফাইল"
      description="শিক্ষার্থীর ব্যক্তিগত, হাজিরা, ফি ও আবাসন রেকর্ড।"
    >
      <StudentProfilePage id={params.id} />
    </AdminShell>
  );
}

export default function StudentProfileRoute() {
  return (
    <Suspense
      fallback={
        <div className="grid min-h-screen place-items-center text-sm text-muted-foreground">
          শিক্ষার্থীর তথ্য লোড হচ্ছে…
        </div>
      }
    >
      <StudentProfileRouteInner />
    </Suspense>
  );
}
