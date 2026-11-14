"use client";

import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, LoaderCircle, Save } from "lucide-react";
import { mealPlanHooks } from "@/hooks/api-hooks";
import { getApiErrorMessage } from "@/server/api-client";
import { mealPlanCreateSchema, type MealPlanCreate } from "@/validators/meal";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const mealNames = {
  breakfast: "সকালের নাস্তা",
  lunch: "দুপুরের খাবার",
  dinner: "রাতের খাবার",
} as const;

export function MealPlanForm({
  initialPlan,
}: {
  initialPlan?: MealPlanCreate & { id: string };
}) {
  const router = useRouter();
  const createPlan = mealPlanHooks.useCreate();
  const updatePlan = mealPlanHooks.useUpdate();
  const defaultValues: MealPlanCreate = initialPlan
    ? {
        date: initialPlan.date,
        mealType: initialPlan.mealType,
        menu: initialPlan.menu,
      }
    : { date: "", mealType: "breakfast", menu: "" };
  const form = useForm<MealPlanCreate>({
    resolver: zodResolver(mealPlanCreateSchema),
    defaultValues,
  });
  const selectedMeal = useWatch({ control: form.control, name: "mealType" });

  const onSubmit = (input: MealPlanCreate) => {
    if (initialPlan) {
      updatePlan.mutate(
        { id: initialPlan.id, data: input },
        { onSuccess: () => router.push("/meals") },
      );
      return;
    }
    createPlan.mutate(input, { onSuccess: () => router.push("/meals") });
  };
  const error = createPlan.error ?? updatePlan.error;
  const pending = createPlan.isPending || updatePlan.isPending;

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
      <Card className="rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
        <CardHeader className="border-b border-emerald-900/5 px-4 py-3">
          <CardTitle className="text-sm font-bold">খাবার পরিকল্পনা</CardTitle>
          <p className="text-[10px] text-muted-foreground">
            তারিখ, খাবারের ধরন এবং মেনু নির্ধারণ করুন
          </p>
        </CardHeader>
        <CardContent className="grid gap-4 p-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="date">
              তারিখ <span className="text-destructive">*</span>
            </Label>
            <Input
              id="date"
              type="date"
              className="h-9 rounded-md"
              aria-invalid={Boolean(form.formState.errors.date)}
              {...form.register("date")}
            />
            {form.formState.errors.date && (
              <p className="text-[10px] text-destructive">তারিখ আবশ্যক</p>
            )}
          </div>
          <div className="space-y-1.5">
            <Label>
              খাবারের ধরন <span className="text-destructive">*</span>
            </Label>
            <Select
              value={selectedMeal}
              onValueChange={(value) => {
                if (value)
                  form.setValue(
                    "mealType",
                    value as MealPlanCreate["mealType"],
                    { shouldValidate: true },
                  );
              }}
            >
              <SelectTrigger className="h-9 w-full rounded-md">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="breakfast">{mealNames.breakfast}</SelectItem>
                <SelectItem value="lunch">{mealNames.lunch}</SelectItem>
                <SelectItem value="dinner">{mealNames.dinner}</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="menu">
              মেনু <span className="text-destructive">*</span>
            </Label>
            <Input
              id="menu"
              placeholder="আজকের খাবারের মেনু"
              className="h-9 rounded-md"
              aria-invalid={Boolean(form.formState.errors.menu)}
              {...form.register("menu")}
            />
            {form.formState.errors.menu && (
              <p className="text-[10px] text-destructive">মেনু আবশ্যক</p>
            )}
          </div>
        </CardContent>
      </Card>
      {error && (
        <p
          role="alert"
          className="rounded-md bg-destructive/10 px-3 py-2 text-xs text-destructive"
        >
          পরিকল্পনা সংরক্ষণ করা যায়নি: {getApiErrorMessage(error)}
        </p>
      )}
      <div className="sticky bottom-2 z-10 flex justify-end gap-2 rounded-lg border border-emerald-900/5 bg-white/95 p-3 shadow-md backdrop-blur">
        <Button
          type="button"
          variant="outline"
          className="h-9 rounded-md"
          onClick={() => router.back()}
        >
          <ArrowLeft /> বাতিল
        </Button>
        <Button
          type="button"
          variant="secondary"
          className="h-9 rounded-md"
          onClick={() => form.reset(defaultValues)}
        >
          ফর্ম পরিষ্কার
        </Button>
        <Button type="submit" className="h-9 rounded-md" disabled={pending}>
          {pending ? <LoaderCircle className="animate-spin" /> : <Save />}
          {pending
            ? "সংরক্ষণ হচ্ছে…"
            : initialPlan
              ? "পরিবর্তন সংরক্ষণ"
              : "পরিকল্পনা সংরক্ষণ"}
          <ArrowRight />
        </Button>
      </div>
    </form>
  );
}
