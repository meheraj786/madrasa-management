"use client";

import { mealPlanHooks } from "@/hooks/api-hooks";
import { getApiErrorMessage } from "@/server/api-client";
import { MealPlanForm } from "@/components/meal-plan-form";

export function MealPlanEditForm({ id }: { id: string }) {
  const query = mealPlanHooks.useDetail(id);
  if (query.isPending)
    return (
      <p className="py-16 text-center text-sm text-muted-foreground">
        পরিকল্পনা লোড হচ্ছে…
      </p>
    );
  if (query.isError || !query.data)
    return (
      <p role="alert" className="py-16 text-center text-sm text-destructive">
        {query.isError
          ? getApiErrorMessage(query.error)
          : "পরিকল্পনা পাওয়া যায়নি"}
      </p>
    );
  return <MealPlanForm key={query.data.id} initialPlan={query.data} />;
}
