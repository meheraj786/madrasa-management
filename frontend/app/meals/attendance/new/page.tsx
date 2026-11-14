import { AdminShell } from "@/components/admin-shell";
import { MealAttendanceForm } from "@/components/meal-attendance-form";

export default function NewMealAttendanceRoute() {
  return (
    <AdminShell
      title="খাবার উপস্থিতি নথিভুক্ত"
      description="বিদ্যমান খাবার পরিকল্পনায় একজন শিক্ষার্থীর অবস্থা নথিভুক্ত করুন।"
    >
      <MealAttendanceForm />
    </AdminShell>
  );
}
