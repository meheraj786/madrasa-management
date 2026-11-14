"use client";

import { Suspense } from "react";
import { useParams } from "next/navigation";
import { AdminShell } from "@/components/admin-shell";
import { MealPlanEditForm } from "@/components/meal-plan-edit-form";

function EditMealPlanInner() {
  const params = useParams<{ id: string }>();
  return (
    <AdminShell
      title="খাবার পরিকল্পনা পরিবর্তন"
      description="পরিকল্পনার schema-ভিত্তিক তথ্য হালনাগাদ করুন।"
    >
      <MealPlanEditForm id={params.id} />
    </AdminShell>
  );
}

export default function EditMealPlanRoute() {
  return (
    <Suspense
      fallback={
        <div className="grid min-h-screen place-items-center text-sm text-muted-foreground">
          পরিকল্পনা লোড হচ্ছে…
        </div>
      }
    >
      <EditMealPlanInner />
    </Suspense>
  );
}
