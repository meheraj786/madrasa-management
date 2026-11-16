"use client";

import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, LoaderCircle, Save } from "lucide-react";
import {
  classHooks,
  classSubjectHooks,
  subjectHooks,
  teacherHooks,
} from "@/hooks/api-hooks";
import { getApiErrorMessage } from "@/server/api-client";
import {
  classSubjectCreateSchema,
  type ClassSubjectCreate,
} from "@/validators/academic";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function ClassSubjectForm({
  initialAssignment,
}: {
  initialAssignment?: ClassSubjectCreate & { id: string };
}) {
  const router = useRouter();
  const classes = classHooks.useList({ page: 1, limit: 100 });
  const subjects = subjectHooks.useList({ page: 1, limit: 100 });
  const teachers = teacherHooks.useList({ page: 1, limit: 100 });
  const createAssignment = classSubjectHooks.useCreate();
  const updateAssignment = classSubjectHooks.useUpdate();
  const defaultValues: ClassSubjectCreate = initialAssignment
    ? {
        classId: initialAssignment.classId,
        subjectId: initialAssignment.subjectId,
        teacherId: initialAssignment.teacherId,
      }
    : { classId: "", subjectId: "", teacherId: "" };
  const form = useForm<ClassSubjectCreate>({
    resolver: zodResolver(classSubjectCreateSchema),
    defaultValues,
  });
  const selectedClass = useWatch({ control: form.control, name: "classId" });
  const selectedSubject = useWatch({
    control: form.control,
    name: "subjectId",
  });
  const selectedTeacher = useWatch({
    control: form.control,
    name: "teacherId",
  });

  const onSubmit = (input: ClassSubjectCreate) => {
    if (initialAssignment) {
      updateAssignment.mutate(
        { id: initialAssignment.id, data: input },
        { onSuccess: () => router.push("/classes") },
      );
      return;
    }
    createAssignment.mutate(input, {
      onSuccess: () => router.push("/classes"),
    });
  };
  const error =
    createAssignment.error ??
    updateAssignment.error ??
    classes.error ??
    subjects.error ??
    teachers.error;
  const pending =
    createAssignment.isPending ||
    updateAssignment.isPending ||
    classes.isPending ||
    subjects.isPending ||
    teachers.isPending;

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
      <Card className="rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
        <CardHeader className="border-b border-emerald-900/5 px-4 py-3">
          <CardTitle className="text-sm font-bold">
            শ্রেণি, বিষয় ও শিক্ষক
          </CardTitle>
          <p className="text-[10px] text-muted-foreground">
            তিনটি বিদ্যমান রেকর্ড বেছে নিয়ে বরাদ্দ তৈরি করুন
          </p>
        </CardHeader>
        <CardContent className="grid gap-4 p-4 sm:grid-cols-2 xl:grid-cols-3">
          <div className="space-y-1.5">
            <Label>
              শ্রেণি <span className="text-destructive">*</span>
            </Label>
            <Select
              value={selectedClass || "empty"}
              itemToStringValue={(value) => {
                const item = classes.data?.data.find((record) => record.id === value);
                return item
                  ? `${item.name}${item.section ? ` · ${item.section}` : ""} · ${item.academicYear}`
                  : "শ্রেণি নির্বাচন করুন";
              }}
              onValueChange={(value) =>
                form.setValue(
                  "classId",
                  value === "empty" ? "" : (value ?? ""),
                  { shouldValidate: true },
                )
              }
            >
              <SelectTrigger className="h-9 w-full rounded-md">
                <SelectValue placeholder="শ্রেণি নির্বাচন করুন" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="empty">শ্রেণি নির্বাচন করুন</SelectItem>
                {(classes.data?.data ?? []).map((item) => (
                  <SelectItem key={item.id} value={item.id}>
                    {item.name}
                    {item.section ? ` · ${item.section}` : ""} ·{" "}
                    {item.academicYear}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {form.formState.errors.classId && (
              <p className="text-[10px] text-destructive">
                শ্রেণি নির্বাচন আবশ্যক
              </p>
            )}
          </div>
          <div className="space-y-1.5">
            <Label>
              বিষয় <span className="text-destructive">*</span>
            </Label>
            <Select
              value={selectedSubject || "empty"}
              itemToStringValue={(value) => {
                const item = subjects.data?.data.find((record) => record.id === value);
                return item ? `${item.name} · ${item.code}` : "বিষয় নির্বাচন করুন";
              }}
              onValueChange={(value) =>
                form.setValue(
                  "subjectId",
                  value === "empty" ? "" : (value ?? ""),
                  { shouldValidate: true },
                )
              }
            >
              <SelectTrigger className="h-9 w-full rounded-md">
                <SelectValue placeholder="বিষয় নির্বাচন করুন" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="empty">বিষয় নির্বাচন করুন</SelectItem>
                {(subjects.data?.data ?? []).map((item) => (
                  <SelectItem key={item.id} value={item.id}>
                    {item.name} · {item.code}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {form.formState.errors.subjectId && (
              <p className="text-[10px] text-destructive">
                বিষয় নির্বাচন আবশ্যক
              </p>
            )}
          </div>
          <div className="space-y-1.5">
            <Label>
              শিক্ষক <span className="text-destructive">*</span>
            </Label>
            <Select
              value={selectedTeacher || "empty"}
              itemToStringValue={(value) => {
                const item = teachers.data?.data.find((record) => record.id === value);
                return item ? `${item.nameBn} · ${item.designation}` : "শিক্ষক নির্বাচন করুন";
              }}
              onValueChange={(value) =>
                form.setValue(
                  "teacherId",
                  value === "empty" ? "" : (value ?? ""),
                  { shouldValidate: true },
                )
              }
            >
              <SelectTrigger className="h-9 w-full rounded-md">
                <SelectValue placeholder="শিক্ষক নির্বাচন করুন" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="empty">শিক্ষক নির্বাচন করুন</SelectItem>
                {(teachers.data?.data ?? []).map((item) => (
                  <SelectItem key={item.id} value={item.id}>
                    {item.nameBn} · {item.designation}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {form.formState.errors.teacherId && (
              <p className="text-[10px] text-destructive">
                শিক্ষক নির্বাচন আবশ্যক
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
          বরাদ্দ সংরক্ষণ করা যায়নি: {getApiErrorMessage(error)}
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
            : initialAssignment
              ? "পরিবর্তন সংরক্ষণ"
              : "বরাদ্দ সংরক্ষণ"}
          <ArrowRight />
        </Button>
      </div>
    </form>
  );
}
