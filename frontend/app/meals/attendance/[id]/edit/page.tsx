"use client";

import { Suspense } from "react";
import { useParams } from "next/navigation";
import { AdminShell } from "@/components/admin-shell";
import { MealAttendanceEditForm } from "@/components/meal-attendance-edit-form";

function EditMealAttendanceInner() {
  const params = useParams<{ id: string }>();
  return (
    <AdminShell
      title="খাবার উপস্থিতি পরিবর্তন"
      description="নির্বাচিত শিক্ষার্থীর খাবার উপস্থিতির অবস্থা হালনাগাদ করুন।"
    >
      <MealAttendanceEditForm id={params.id} />
    </AdminShell>
  );
}

export default function EditMealAttendanceRoute() {
  return (
    <Suspense
      fallback={
        <div className="grid min-h-screen place-items-center text-sm text-muted-foreground">
          উপস্থিতি লোড হচ্ছে…
        </div>
      }
    >
      <EditMealAttendanceInner />
    </Suspense>
  );
}
