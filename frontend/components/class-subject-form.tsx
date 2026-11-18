"use client";

import { useRef, useState, type FormEvent } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  LoaderCircle,
  Plus,
  Save,
  Trash2,
} from "lucide-react";
import {
  classHooks,
  classSubjectHooks,
  subjectHooks,
  teacherHooks,
} from "@/hooks/api-hooks";
import { getApiErrorMessage } from "@/server/api-client";
import {
  classSubjectBatchCreateSchema,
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

type AssignmentRow = {
  key: number;
  subjectId: string;
  teacherId: string;
};

export function ClassSubjectForm({
  initialAssignment,
}: {
  initialAssignment?: ClassSubjectCreate & { id: string };
}) {
  return initialAssignment ? (
    <SingleClassSubjectForm initialAssignment={initialAssignment} />
  ) : (
    <ClassSubjectBatchForm />
  );
}

function ClassSubjectBatchForm() {
  const router = useRouter();
  const classes = classHooks.useList({ page: 1, limit: 100 });
  const subjects = subjectHooks.useList({ page: 1, limit: 100 });
  const teachers = teacherHooks.useList({ page: 1, limit: 100 });
  const [classId, setClassId] = useState("");
  const [rows, setRows] = useState<AssignmentRow[]>([
    { key: 0, subjectId: "", teacherId: "" },
  ]);
  const [validationMessage, setValidationMessage] = useState("");
  const nextRowKey = useRef(1);
  const saveBatch = classSubjectHooks.useCreateBatch();
  const existingAssignments = classSubjectHooks.useList(
    { page: 1, limit: 100, classId },
    Boolean(classId),
  );
  const assignedSubjectIds = new Set(
    (existingAssignments.data?.data ?? []).map((assignment) => assignment.subjectId),
  );
  const availableSubjectCount = (subjects.data?.data ?? []).filter(
    (subject) => !assignedSubjectIds.has(subject.id),
  ).length;

  const resetForm = () => {
    setClassId("");
    setRows([{ key: 0, subjectId: "", teacherId: "" }]);
    setValidationMessage("");
    nextRowKey.current = 1;
    saveBatch.reset();
  };

  const updateRow = (
    key: number,
    field: "subjectId" | "teacherId",
    value: string,
  ) => {
    setRows((current) =>
      current.map((row) => (row.key === key ? { ...row, [field]: value } : row)),
    );
    setValidationMessage("");
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = classSubjectBatchCreateSchema.safeParse({
      classId,
      assignments: rows.map(({ subjectId, teacherId }) => ({
        subjectId,
        teacherId,
      })),
    });
    if (!parsed.success) {
      setValidationMessage(
        "প্রতিটি সারিতে বিষয় ও শিক্ষক বাছাই করুন; একই বিষয় একাধিকবার দেওয়া যাবে না।",
      );
      return;
    }

    saveBatch.mutate(parsed.data, {
      onSuccess: () => router.push("/classes"),
    });
  };

  const error =
    saveBatch.error ??
    classes.error ??
    subjects.error ??
    teachers.error ??
    existingAssignments.error;
  const pending =
    saveBatch.isPending ||
    classes.isPending ||
    subjects.isPending ||
    teachers.isPending ||
    existingAssignments.isPending;

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <Card className="rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
        <CardHeader className="border-b border-emerald-900/5 px-4 py-3">
          <CardTitle className="text-sm font-bold">
            শ্রেণির বিষয় ও শিক্ষক বরাদ্দ
          </CardTitle>
          <p className="text-[10px] text-muted-foreground">
            একটি শ্রেণি বেছে নিয়ে একাধিক বিষয়-শিক্ষক যোগ করে একবারে সংরক্ষণ করুন
          </p>
        </CardHeader>
        <CardContent className="space-y-4 p-4">
          <div className="max-w-xl space-y-1.5">
            <Label>
              শ্রেণি <span className="text-destructive">*</span>
            </Label>
            <Select
              value={classId || "empty"}
              itemToStringLabel={(value) => {
                const item = classes.data?.data.find(
                  (record) => record.id === value,
                );
                return item
                  ? `${item.name}${item.section ? ` · ${item.section}` : ""} · ${item.academicYear}`
                  : "শ্রেণি নির্বাচন করুন";
              }}
              onValueChange={(value) => {
                setClassId(value === "empty" ? "" : (value ?? ""));
                setRows([{ key: 0, subjectId: "", teacherId: "" }]);
                setValidationMessage("");
                saveBatch.reset();
              }}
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
          </div>

          {classId && (
            <div className="space-y-3 border-t border-emerald-900/5 pt-4">
              <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]">
                <p className="text-[10px] font-semibold text-muted-foreground">
                  বিষয়
                </p>
                <p className="text-[10px] font-semibold text-muted-foreground">
                  শিক্ষক
                </p>
                <span />
              </div>
              {rows.map((row, index) => {
                const unavailableSubjectIds = new Set([
                  ...assignedSubjectIds,
                  ...rows
                    .filter((other) => other.key !== row.key)
                    .map((other) => other.subjectId),
                ]);
                return (
                  <div
                    key={row.key}
                    className="grid items-end gap-2 rounded-md border border-emerald-900/10 p-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]"
                  >
                    <div className="space-y-1.5">
                      <Label className="text-[10px] sm:hidden">
                        বিষয় {index + 1}
                      </Label>
                      <Select
                        value={row.subjectId || "empty"}
                        itemToStringLabel={(value) => {
                          const item = subjects.data?.data.find(
                            (record) => record.id === value,
                          );
                          return item
                            ? `${item.name} · ${item.code}`
                            : "বিষয় নির্বাচন করুন";
                        }}
                        onValueChange={(value) =>
                          updateRow(
                            row.key,
                            "subjectId",
                            value === "empty" ? "" : (value ?? ""),
                          )
                        }
                      >
                        <SelectTrigger className="h-9 w-full rounded-md">
                          <SelectValue placeholder="বিষয় নির্বাচন করুন" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="empty">
                            বিষয় নির্বাচন করুন
                          </SelectItem>
                          {(subjects.data?.data ?? [])
                            .filter(
                              (item) =>
                                !unavailableSubjectIds.has(item.id) ||
                                item.id === row.subjectId,
                            )
                            .map((item) => (
                              <SelectItem key={item.id} value={item.id}>
                                {item.name} · {item.code}
                              </SelectItem>
                            ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-[10px] sm:hidden">শিক্ষক</Label>
                      <Select
                        value={row.teacherId || "empty"}
                        itemToStringLabel={(value) => {
                          const item = teachers.data?.data.find(
                            (record) => record.id === value,
                          );
                          return item
                            ? `${item.nameBn} · ${item.designation}`
                            : "শিক্ষক নির্বাচন করুন";
                        }}
                        onValueChange={(value) =>
                          updateRow(
                            row.key,
                            "teacherId",
                            value === "empty" ? "" : (value ?? ""),
                          )
                        }
                      >
                        <SelectTrigger className="h-9 w-full rounded-md">
                          <SelectValue placeholder="শিক্ষক নির্বাচন করুন" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="empty">
                            শিক্ষক নির্বাচন করুন
                          </SelectItem>
                          {(teachers.data?.data ?? []).map((item) => (
                            <SelectItem key={item.id} value={item.id}>
                              {item.nameBn} · {item.designation}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={`বিষয় ${index + 1} সরান`}
                      disabled={rows.length === 1}
                      onClick={() =>
                        setRows((current) =>
                          current.filter((entry) => entry.key !== row.key),
                        )
                      }
                    >
                      <Trash2 />
                    </Button>
                  </div>
                );
              })}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[10px] text-muted-foreground">
                  {assignedSubjectIds.size
                    ? "এই শ্রেণিতে আগে বরাদ্দ করা বিষয়গুলো আর দেখানো হবে না।"
                    : "প্রতিটি বিষয়ে একজন শিক্ষক নির্বাচন করুন।"}
                </p>
                <Button
                  type="button"
                  variant="outline"
                  className="h-8 rounded-md text-[10px]"
                  disabled={
                    rows.length >= availableSubjectCount || pending
                  }
                  onClick={() => {
                    setRows((current) => [
                      ...current,
                      {
                        key: nextRowKey.current,
                        subjectId: "",
                        teacherId: "",
                      },
                    ]);
                    nextRowKey.current += 1;
                  }}
                >
                  <Plus /> আরেকটি বিষয় যোগ করুন
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {validationMessage && (
        <p role="alert" className="text-xs text-destructive">
          {validationMessage}
        </p>
      )}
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
          onClick={resetForm}
        >
          ফর্ম পরিষ্কার
        </Button>
        <Button type="submit" className="h-9 rounded-md" disabled={pending}>
          {pending ? <LoaderCircle className="animate-spin" /> : <Save />}
          {saveBatch.isPending ? "সংরক্ষণ হচ্ছে…" : "সব বরাদ্দ সংরক্ষণ"}
          <ArrowRight />
        </Button>
      </div>
    </form>
  );
}

function SingleClassSubjectForm({
  initialAssignment,
}: {
  initialAssignment: ClassSubjectCreate & { id: string };
}) {
  const router = useRouter();
  const classes = classHooks.useList({ page: 1, limit: 100 });
  const subjects = subjectHooks.useList({ page: 1, limit: 100 });
  const teachers = teacherHooks.useList({ page: 1, limit: 100 });
  const updateAssignment = classSubjectHooks.useUpdate();
  const defaultValues: ClassSubjectCreate = {
    classId: initialAssignment.classId,
    subjectId: initialAssignment.subjectId,
    teacherId: initialAssignment.teacherId,
  };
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
    updateAssignment.mutate(
      { id: initialAssignment.id, data: input },
      { onSuccess: () => router.push("/classes") },
    );
  };
  const error =
    updateAssignment.error ??
    classes.error ??
    subjects.error ??
    teachers.error;
  const pending =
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
            বরাদ্দের তথ্য পরিবর্তন করুন
          </p>
        </CardHeader>
        <CardContent className="grid gap-4 p-4 sm:grid-cols-2 xl:grid-cols-3">
          <div className="space-y-1.5">
            <Label>
              শ্রেণি <span className="text-destructive">*</span>
            </Label>
            <Select
              value={selectedClass || "empty"}
              itemToStringLabel={(value) => {
                const item = classes.data?.data.find(
                  (record) => record.id === value,
                );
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
          </div>
          <div className="space-y-1.5">
            <Label>
              বিষয় <span className="text-destructive">*</span>
            </Label>
            <Select
              value={selectedSubject || "empty"}
              itemToStringLabel={(value) => {
                const item = subjects.data?.data.find(
                  (record) => record.id === value,
                );
                return item
                  ? `${item.name} · ${item.code}`
                  : "বিষয় নির্বাচন করুন";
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
          </div>
          <div className="space-y-1.5">
            <Label>
              শিক্ষক <span className="text-destructive">*</span>
            </Label>
            <Select
              value={selectedTeacher || "empty"}
              itemToStringLabel={(value) => {
                const item = teachers.data?.data.find(
                  (record) => record.id === value,
                );
                return item
                  ? `${item.nameBn} · ${item.designation}`
                  : "শিক্ষক নির্বাচন করুন";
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
        <Button type="submit" className="h-9 rounded-md" disabled={pending}>
          {pending ? <LoaderCircle className="animate-spin" /> : <Save />}
          {pending ? "সংরক্ষণ হচ্ছে…" : "পরিবর্তন সংরক্ষণ"}
          <ArrowRight />
        </Button>
      </div>
    </form>
  );
}
