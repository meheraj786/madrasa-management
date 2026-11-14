import { AdminShell } from "@/components/admin-shell";
import { MealPlanForm } from "@/components/meal-plan-form";

export default function NewMealPlanRoute() {
  return (
    <AdminShell
      title="খাবার পরিকল্পনা"
      description="তারিখ, খাবারের ধরন এবং মেনু নির্ধারণ করুন।"
    >
      <MealPlanForm />
    </AdminShell>
  );
}
