"use client";

import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, LoaderCircle, Save } from "lucide-react";
import {
  mealAttendanceHooks,
  useAllStudents,
} from "@/hooks/api-hooks";
import { getApiErrorMessage } from "@/server/api-client";
import { localDate } from "@/components/academic-ui";
import {
  mealAttendanceCreateSchema,
  type MealAttendanceCreate,
} from "@/validators/meal";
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
  breakfast: "սকালের নাস্তা",
  lunch: "দুপুরের খাবার",
  dinner: "রাতের খাবার",
} as const;
const statusNames = {
  eaten: "গ্রহণ করেছেন",
  skipped: "বাদ দিয়েছেন",
  absent: "অনুপস্থিত",
} as const;
export function MealAttendanceForm({
  initialAttendance,
}: {
  initialAttendance?: MealAttendanceCreate & { id: string };
}) {
  const router = useRouter();
  const students = useAllStudents();
  const createAttendance = mealAttendanceHooks.useCreate();
  const updateAttendance = mealAttendanceHooks.useUpdate();
  const defaultValues: MealAttendanceCreate = initialAttendance
    ? {
        studentId: initialAttendance.studentId,
        date: initialAttendance.date,
        mealType: initialAttendance.mealType,
        status: initialAttendance.status,
      }
    : {
        studentId: "",
        date: localDate(),
        mealType: "breakfast",
        status: "eaten",
      };
  const form = useForm<MealAttendanceCreate>({
    resolver: zodResolver(mealAttendanceCreateSchema),
    defaultValues,
  });
  const studentId = useWatch({ control: form.control, name: "studentId" });
  const attendanceDate = useWatch({ control: form.control, name: "date" });
  const mealType = useWatch({ control: form.control, name: "mealType" });
  const mealStatus = useWatch({ control: form.control, name: "status" });
  const studentRows = (students.data?.data ?? []).filter(
    (student) => student.isActive,
  );

  const onSubmit = (input: MealAttendanceCreate) => {
    if (initialAttendance) {
      updateAttendance.mutate(
        { id: initialAttendance.id, data: input },
        { onSuccess: () => router.push("/meals") },
      );
      return;
    }
    createAttendance.mutate(input, { onSuccess: () => router.push("/meals") });
  };
  const error =
    createAttendance.error ??
    updateAttendance.error ??
    students.error;
  const pending =
    createAttendance.isPending ||
    updateAttendance.isPending ||
    students.isPending;

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
      <Card className="rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
        <CardHeader className="border-b border-emerald-900/5 px-4 py-3">
          <CardTitle className="text-sm font-bold">
            শিক্ষার্থীর খাবার উপস্থিতি
          </CardTitle>
          <p className="text-[10px] text-muted-foreground">
            তারিখ ও খাবারের বেলা বেছে নিয়ে শিক্ষার্থীর উপস্থিতি নথিভুক্ত করুন
          </p>
        </CardHeader>
        <CardContent className="grid gap-4 p-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label>
              তারিখ <span className="text-destructive">*</span>
            </Label>
            <Input
              type="date"
              value={attendanceDate}
              onChange={(event) =>
                form.setValue("date", event.target.value, {
                  shouldValidate: true,
                })
              }
              className="h-9 rounded-md"
            />
            {form.formState.errors.date && (
              <p className="text-[10px] text-destructive">
                তারিখ নির্বাচন আবশ্যক
              </p>
            )}
          </div>
          <div className="space-y-1.5">
            <Label>
              খাবারের বেলা <span className="text-destructive">*</span>
            </Label>
            <Select
              value={mealType}
              itemToStringLabel={(value) =>
                mealNames[value as keyof typeof mealNames] ?? value
              }
              onValueChange={(value) =>
                value &&
                form.setValue("mealType", value as MealAttendanceCreate["mealType"], {
                  shouldValidate: true,
                })
              }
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
          <div className="space-y-1.5">
            <Label>
              শিক্ষার্থী <span className="text-destructive">*</span>
            </Label>
            <Select
              value={studentId || "empty"}
              itemToStringLabel={(value) => {
                if (value === "empty") return "শিক্ষার্থী নির্বাচন করুন";
                const student = studentRows.find((item) => item.id === value);
                return student
                  ? `${student.nameBn || student.name} · ${student.studentId}`
                  : "শিক্ষার্থী তথ্য নেই";
              }}
              onValueChange={(value) =>
                form.setValue(
                  "studentId",
                  value === "empty" ? "" : (value ?? ""),
                  { shouldValidate: true },
                )
              }
            >
              <SelectTrigger className="h-9 w-full rounded-md">
                <SelectValue placeholder="শিক্ষার্থী নির্বাচন করুন" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="empty">শিক্ষার্থী নির্বাচন করুন</SelectItem>
                {studentRows.map((student) => (
                  <SelectItem key={student.id} value={student.id}>
                    {student.nameBn || student.name} · {student.studentId}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {form.formState.errors.studentId && (
              <p className="text-[10px] text-destructive">
                শিক্ষার্থী নির্বাচন আবশ্যক
              </p>
            )}
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label>
              অবস্থা <span className="text-destructive">*</span>
            </Label>
            <Select
              value={mealStatus}
              itemToStringLabel={(value) =>
                statusNames[value as keyof typeof statusNames] ?? value
              }
              onValueChange={(value) => {
                if (value)
                  form.setValue(
                    "status",
                    value as MealAttendanceCreate["status"],
                    { shouldValidate: true },
                  );
              }}
            >
              <SelectTrigger className="h-9 w-full rounded-md">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="eaten">{statusNames.eaten}</SelectItem>
                <SelectItem value="skipped">{statusNames.skipped}</SelectItem>
                <SelectItem value="absent">{statusNames.absent}</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>
      {error && (
        <p
          role="alert"
          className="rounded-md bg-destructive/10 px-3 py-2 text-xs text-destructive"
        >
          উপস্থিতি সংরক্ষণ করা যায়নি: {getApiErrorMessage(error)}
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
          {createAttendance.isPending || updateAttendance.isPending ? (
            <LoaderCircle className="animate-spin" />
          ) : (
            <Save />
          )}
          {createAttendance.isPending || updateAttendance.isPending
            ? "সংরক্ষণ হচ্ছে…"
            : initialAttendance
              ? "পরিবর্তন সংরক্ষণ"
              : "উপস্থিতি সংরক্ষণ"}
          <ArrowRight />
        </Button>
      </div>
    </form>
  );
}
