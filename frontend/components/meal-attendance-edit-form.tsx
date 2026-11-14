"use client";

import { mealAttendanceHooks } from "@/hooks/api-hooks";
import { getApiErrorMessage } from "@/server/api-client";
import { MealAttendanceForm } from "@/components/meal-attendance-form";

export function MealAttendanceEditForm({ id }: { id: string }) {
  const query = mealAttendanceHooks.useDetail(id);
  if (query.isPending)
    return (
      <p className="py-16 text-center text-sm text-muted-foreground">
        উপস্থিতি রেকর্ড লোড হচ্ছে…
      </p>
    );
  if (query.isError || !query.data)
    return (
      <p role="alert" className="py-16 text-center text-sm text-destructive">
        {query.isError ? getApiErrorMessage(query.error) : "রেকর্ড পাওয়া যায়নি"}
      </p>
    );
  return (
    <MealAttendanceForm key={query.data.id} initialAttendance={query.data} />
  );
}
