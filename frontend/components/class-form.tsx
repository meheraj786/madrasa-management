"use client";

import { useEffect, useMemo } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, LoaderCircle, Save } from "lucide-react";
import {
  classHooks,
  useAcademicYearSettings,
  useAllAcademicYears,
} from "@/hooks/api-hooks";
import { getApiErrorMessage } from "@/server/api-client";
import { classCreateSchema, type ClassCreate } from "@/validators/academic";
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

const shifts = {
  morning: "সবায়ী",
  evening: "মাসায়ী",
  day: "দুপুর",
  night: "রাত",
} as const;

export function ClassForm({
  initialClass,
}: {
  initialClass?: ClassCreate & { id: string };
}) {
  const router = useRouter();
  const createClass = classHooks.useCreate();
  const updateClass = classHooks.useUpdate();
  const academicYears = useAllAcademicYears();
  const academicYearSettings = useAcademicYearSettings();
  const academicYearOptions = useMemo(
    () => academicYears.data?.data ?? [],
    [academicYears.data?.data],
  );
  const currentAcademicYearId =
    academicYearSettings.data?.currentAcademicYearId ??
    academicYearOptions.find((year) => year.isActive)?.id ??
    "";
  const defaultValues: ClassCreate = initialClass
    ? {
        name: initialClass.name,
        section: initialClass.section ?? "",
        shift: initialClass.shift,
    academicYearId:
      initialClass.academicYearId ??
      academicYearOptions.find(
        (year) => year.name === initialClass.academicYear,
      )?.id,
        academicYear: initialClass.academicYear,
      }
    : {
        name: "",
        section: "",
        shift: "morning",
        academicYearId: currentAcademicYearId || undefined,
        academicYear:
          academicYearOptions.find((year) => year.id === currentAcademicYearId)
            ?.name ?? "",
      };
  const form = useForm<ClassCreate>({
    resolver: zodResolver(classCreateSchema),
    defaultValues,
  });
  const selectedShift = useWatch({ control: form.control, name: "shift" });
  const selectedAcademicYearId = useWatch({
    control: form.control,
    name: "academicYearId",
  });

  useEffect(() => {
    if (!initialClass && !selectedAcademicYearId && currentAcademicYearId) {
      form.setValue("academicYearId", currentAcademicYearId);
      const year = academicYearOptions.find(
        (item) => item.id === currentAcademicYearId,
      );
      if (year) form.setValue("academicYear", year.name);
    }
  }, [
    academicYearOptions,
    currentAcademicYearId,
    form,
    initialClass,
    selectedAcademicYearId,
  ]);

  const onSubmit = (input: ClassCreate) => {
    if (initialClass) {
      updateClass.mutate(
        { id: initialClass.id, data: input },
        { onSuccess: () => router.push("/classes") },
      );
      return;
    }
    createClass.mutate(input, { onSuccess: () => router.push("/classes") });
  };
  const error = createClass.error ?? updateClass.error;
  const pending = createClass.isPending || updateClass.isPending;

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
      <Card className="rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
        <CardHeader className="border-b border-emerald-900/5 px-4 py-3">
          <CardTitle className="text-sm font-bold">শ্রেণির তথ্য</CardTitle>
          <p className="text-[10px] text-muted-foreground">
            তারকাচিহ্নিত তথ্য আবশ্যক
          </p>
        </CardHeader>
        <CardContent className="grid gap-4 p-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="name">
              শ্রেণির নাম <span className="text-destructive">*</span>
            </Label>
            <Input
              id="name"
              placeholder="যেমন: নূরানী প্রথম জামাত"
              className="h-9 rounded-md"
              aria-invalid={Boolean(form.formState.errors.name)}
              {...form.register("name")}
            />
            {form.formState.errors.name && (
              <p className="text-[10px] text-destructive">
                {form.formState.errors.name.message}
              </p>
            )}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="section">সেকশন</Label>
            <Input
              id="section"
              placeholder="যেমন: A"
              className="h-9 rounded-md"
              {...form.register("section")}
            />
          </div>
          <div className="space-y-1.5">
            <Label>
              শিফট <span className="text-destructive">*</span>
            </Label>
            <Select
              value={selectedShift}
              onValueChange={(value) => {
                if (value)
                  form.setValue("shift", value as ClassCreate["shift"], {
                    shouldValidate: true,
                  });
              }}
            >
              <SelectTrigger className="h-9 w-full rounded-md">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="morning">{shifts.morning}</SelectItem>
                <SelectItem value="evening">{shifts.evening}</SelectItem>
                <SelectItem value="day">{shifts.day}</SelectItem>
                <SelectItem value="night">{shifts.night}</SelectItem>
              </SelectContent>
            </Select>
            {form.formState.errors.shift && (
              <p className="text-[10px] text-destructive">
                {form.formState.errors.shift.message}
              </p>
            )}
          </div>
          <div className="space-y-1.5">
            <Label>
              শিক্ষাবর্ষ <span className="text-destructive">*</span>
            </Label>
            <Select
              value={selectedAcademicYearId ?? ""}
              itemToStringLabel={(value) =>
                academicYearOptions.find((year) => year.id === value)?.name ??
                initialClass?.academicYear ??
                "শিক্ষাবর্ষ নির্বাচন করুন"
              }
              onValueChange={(value) => {
                if (!value) return;
                const year = academicYearOptions.find((item) => item.id === value);
                form.setValue("academicYearId", value, {
                  shouldValidate: true,
                });
                form.setValue("academicYear", year?.name ?? "", {
                  shouldValidate: true,
                });
              }}
            >
              <SelectTrigger className="h-9 w-full rounded-md">
                <SelectValue placeholder="শিক্ষাবর্ষ নির্বাচন করুন" />
              </SelectTrigger>
              <SelectContent>
                {academicYearOptions.map((year) => (
                  <SelectItem key={year.id} value={year.id}>
                    {year.name}
                    {year.id === currentAcademicYearId ? " (চলতি)" : ""}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {form.formState.errors.academicYearId && (
              <p className="text-[10px] text-destructive">
                শিক্ষাবর্ষ নির্বাচন করুন
              </p>
            )}
          </div>
        </CardContent>
      </Card>
      {error && (
        <p
          role="alert"
          className="rounded-md bg-destructive/10 px-3 py-2 text-xs text-destructive"
        >
          সংরক্ষণ করা যায়নি: {getApiErrorMessage(error)}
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
        <Button permissionAction={initialClass ? "update" : "create"} type="submit" className="h-9 rounded-md" disabled={pending}>
          {pending ? <LoaderCircle className="animate-spin" /> : <Save />}
          {pending
            ? "সংরক্ষণ হচ্ছে…"
            : initialClass
              ? "পরিবর্তন সংরক্ষণ"
              : "শ্রেণি সংরক্ষণ"}
          <ArrowRight />
        </Button>
      </div>
    </form>
  );
}
