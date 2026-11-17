"use client";

import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  LoaderCircle,
  Save,
  UserRound,
} from "lucide-react";
import { classHooks, studentHooks } from "@/hooks/api-hooks";
import { getApiErrorMessage } from "@/server/api-client";
import { studentCreateSchema, type StudentCreate } from "@/validators/academic";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

function FieldError({ message }: { message?: string }) {
  return message ? (
    <p className="text-[10px] text-destructive">{message}</p>
  ) : null;
}

export function StudentForm({
  initialStudent,
}: {
  initialStudent?: StudentCreate & { id: string };
}) {
  const router = useRouter();
  const classes = classHooks.useList({ page: 1, limit: 100 });
  const createStudent = studentHooks.useCreate();
  const updateStudent = studentHooks.useUpdate();
  const initialValues: StudentCreate = initialStudent
    ? {
        studentId: initialStudent.studentId,
        name: initialStudent.name,
        nameBn: initialStudent.nameBn,
        dateOfBirth: initialStudent.dateOfBirth,
        gender: initialStudent.gender,
        bloodGroup: initialStudent.bloodGroup,
        residentialType: initialStudent.residentialType,
        admissionDate: initialStudent.admissionDate,
        classId: initialStudent.classId,
        rollNumber: initialStudent.rollNumber,
        guardianName: initialStudent.guardianName,
        guardianPhone: initialStudent.guardianPhone,
        guardianRelation: initialStudent.guardianRelation,
        address: initialStudent.address,
        isActive: initialStudent.isActive,
      }
    : {
        studentId: "",
        name: "",
        nameBn: "",
        dateOfBirth: "",
        gender: "male",
        bloodGroup: "",
        residentialType: "non_residential",
        admissionDate: "",
        classId: "",
        rollNumber: "",
        guardianName: "",
        guardianPhone: "",
        guardianRelation: "পিতা",
        address: "",
        isActive: true,
      };
  const form = useForm<StudentCreate>({
    resolver: zodResolver(studentCreateSchema),
    defaultValues: initialValues,
  });

  const onSubmit = (input: StudentCreate) => {
    if (initialStudent) {
      updateStudent.mutate(
        { id: initialStudent.id, data: input },
        { onSuccess: () => router.push(`/students/${initialStudent.id}`) },
      );
      return;
    }
    createStudent.mutate(input, {
      onSuccess: (student) => router.push(`/students/${student.id}`),
    });
  };
  const isPending = createStudent.isPending || updateStudent.isPending;
  const mutationError = createStudent.error ?? updateStudent.error;

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
      <Card className="rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
        <CardHeader className="flex-row items-center justify-between border-b border-emerald-900/5 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <span className="grid size-8 place-items-center rounded-md bg-primary text-primary-foreground">
              <UserRound className="size-4" />
            </span>
            <div>
              <CardTitle className="text-sm font-bold">
                ব্যক্তিগত ও ভর্তি তথ্য
              </CardTitle>
              <p className="mt-0.5 text-[10px] text-muted-foreground">
                তারকাচিহ্নিত তথ্যগুলো আবশ্যক
              </p>
            </div>
          </div>
          <Badge
            variant="secondary"
            className="border-0 bg-emerald-100 text-[9px] text-emerald-900"
          >
            ১ / ২
          </Badge>
        </CardHeader>
        <CardContent className="grid gap-x-4 gap-y-4 p-4 sm:grid-cols-2 xl:grid-cols-3">
          <div className="space-y-1.5">
            <Label htmlFor="studentId">
              ছাত্র আইডি <span className="text-destructive">*</span>
            </Label>
            <Input
              id="studentId"
              placeholder="MTI-2025-001"
              className="h-9 rounded-md"
              aria-invalid={Boolean(form.formState.errors.studentId)}
              {...form.register("studentId")}
            />
            <FieldError message={form.formState.errors.studentId?.message} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="name">
              নাম (ইংরেজি) <span className="text-destructive">*</span>
            </Label>
            <Input
              id="name"
              placeholder="Muhammad Abdullah"
              className="h-9 rounded-md"
              aria-invalid={Boolean(form.formState.errors.name)}
              {...form.register("name")}
            />
            <FieldError message={form.formState.errors.name?.message} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="nameBn">
              নাম (বাংলা) <span className="text-destructive">*</span>
            </Label>
            <Input
              id="nameBn"
              placeholder="মুহাম্মদ আব্দুল্লাহ"
              className="h-9 rounded-md"
              aria-invalid={Boolean(form.formState.errors.nameBn)}
              {...form.register("nameBn")}
            />
            <FieldError message={form.formState.errors.nameBn?.message} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="dateOfBirth">
              জন্ম তারিখ <span className="text-destructive">*</span>
            </Label>
            <Input
              id="dateOfBirth"
              type="date"
              className="h-9 rounded-md"
              aria-invalid={Boolean(form.formState.errors.dateOfBirth)}
              {...form.register("dateOfBirth")}
            />
            <FieldError message={form.formState.errors.dateOfBirth?.message} />
          </div>
          <div className="space-y-1.5">
            <Label>
              লিঙ্গ <span className="text-destructive">*</span>
            </Label>
            <Controller
              control={form.control}
              name="gender"
              render={({ field }) => (
                <RadioGroup
                  value={field.value}
                  onValueChange={field.onChange}
                  className="flex h-9 items-center gap-4 rounded-md border border-input px-3"
                >
                  <Label className="flex cursor-pointer items-center gap-2 text-xs font-normal">
                    <RadioGroupItem value="male" /> ছাত্র
                  </Label>
                  <Label className="flex cursor-pointer items-center gap-2 text-xs font-normal">
                    <RadioGroupItem value="female" /> ছাত্রী
                  </Label>
                </RadioGroup>
              )}
            />
            <FieldError message={form.formState.errors.gender?.message} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="bloodGroup">রক্তের গ্রুপ</Label>
            <Input
              id="bloodGroup"
              placeholder="যেমন: A+"
              className="h-9 rounded-md"
              {...form.register("bloodGroup")}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="admissionDate">
              ভর্তির তারিখ <span className="text-destructive">*</span>
            </Label>
            <Input
              id="admissionDate"
              type="date"
              className="h-9 rounded-md"
              aria-invalid={Boolean(form.formState.errors.admissionDate)}
              {...form.register("admissionDate")}
            />
            <FieldError
              message={form.formState.errors.admissionDate?.message}
            />
          </div>
          <div className="space-y-1.5">
            <Label>
              আবাসন ধরন <span className="text-destructive">*</span>
            </Label>
            <Controller
              control={form.control}
              name="residentialType"
              render={({ field }) => (
                <RadioGroup
                  value={field.value}
                  onValueChange={field.onChange}
                  className="flex h-9 items-center gap-4 rounded-md border border-input px-3"
                >
                  <Label className="flex cursor-pointer items-center gap-2 text-xs font-normal">
                    <RadioGroupItem value="residential" /> আবাসিক
                  </Label>
                  <Label className="flex cursor-pointer items-center gap-2 text-xs font-normal">
                    <RadioGroupItem value="non_residential" /> অনাবাসিক
                  </Label>
                </RadioGroup>
              )}
            />
            <FieldError
              message={form.formState.errors.residentialType?.message}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="classId">
              শ্রেণি <span className="text-destructive">*</span>
            </Label>
            <Controller
              control={form.control}
              name="classId"
              render={({ field }) => (
                <Select
                  value={field.value || "empty"}
                  itemToStringLabel={(value) => {
                    if (value === "empty") return "শ্রেণি নির্বাচন করুন";
                    const selectedClass = classes.data?.data.find(
                      (item) => item.id === value,
                    );
                    return selectedClass
                      ? `${selectedClass.name}${selectedClass.section ? ` · ${selectedClass.section}` : ""} · ${selectedClass.academicYear}`
                      : "শ্রেণি নির্বাচন করুন";
                  }}
                  onValueChange={(value) =>
                    field.onChange(value === "empty" ? "" : value)
                  }
                >
                  <SelectTrigger id="classId" className="h-9 w-full rounded-md">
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
              )}
            />
            <FieldError message={form.formState.errors.classId?.message} />
            {classes.isError && (
              <p className="text-[10px] text-destructive">
                শ্রেণির তালিকা লোড করা যায়নি
              </p>
            )}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="rollNumber">
              রোল নম্বর <span className="text-destructive">*</span>
            </Label>
            <Input
              id="rollNumber"
              placeholder="০১"
              className="h-9 rounded-md"
              aria-invalid={Boolean(form.formState.errors.rollNumber)}
              {...form.register("rollNumber")}
            />
            <FieldError message={form.formState.errors.rollNumber?.message} />
          </div>
        </CardContent>
      </Card>

      <Card className="rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
        <CardHeader className="border-b border-emerald-900/5 px-4 py-3">
          <CardTitle className="text-sm font-bold">অভিভাবক ও যোগাযোগ</CardTitle>
          <p className="text-[10px] text-muted-foreground">
            জরুরি যোগাযোগের তথ্য দিন
          </p>
        </CardHeader>
        <CardContent className="grid gap-x-4 gap-y-4 p-4 sm:grid-cols-2 xl:grid-cols-3">
          <div className="space-y-1.5">
            <Label htmlFor="guardianName">
              অভিভাবকের নাম <span className="text-destructive">*</span>
            </Label>
            <Input
              id="guardianName"
              placeholder="অভিভাবকের পূর্ণ নাম"
              className="h-9 rounded-md"
              aria-invalid={Boolean(form.formState.errors.guardianName)}
              {...form.register("guardianName")}
            />
            <FieldError message={form.formState.errors.guardianName?.message} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="guardianPhone">
              মোবাইল নম্বর <span className="text-destructive">*</span>
            </Label>
            <Input
              id="guardianPhone"
              type="tel"
              placeholder="01XXXXXXXXX"
              className="h-9 rounded-md"
              aria-invalid={Boolean(form.formState.errors.guardianPhone)}
              {...form.register("guardianPhone")}
            />
            <FieldError
              message={form.formState.errors.guardianPhone?.message}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="guardianRelation">
              সম্পর্ক <span className="text-destructive">*</span>
            </Label>
            <Input
              id="guardianRelation"
              placeholder="পিতা / মাতা / অভিভাবক"
              className="h-9 rounded-md"
              aria-invalid={Boolean(form.formState.errors.guardianRelation)}
              {...form.register("guardianRelation")}
            />
            <FieldError
              message={form.formState.errors.guardianRelation?.message}
            />
          </div>
          <div className="space-y-1.5 sm:col-span-2 xl:col-span-3">
            <Label htmlFor="address">
              ঠিকানা <span className="text-destructive">*</span>
            </Label>
            <Textarea
              id="address"
              placeholder="বাড়ি, গ্রাম/এলাকা, ডাকঘর, উপজেলা, জেলা"
              className="min-h-20 rounded-md"
              aria-invalid={Boolean(form.formState.errors.address)}
              {...form.register("address")}
            />
            <FieldError message={form.formState.errors.address?.message} />
          </div>
          <div className="sm:col-span-2 xl:col-span-3">
            <Controller
              control={form.control}
              name="isActive"
              render={({ field }) => (
                <Label className="flex w-fit cursor-pointer items-center gap-2 text-xs font-normal">
                  <Checkbox
                    checked={field.value ?? true}
                    onCheckedChange={(checked) =>
                      field.onChange(checked === true)
                    }
                  />{" "}
                  ভর্তি শেষে শিক্ষার্থী সক্রিয় থাকবে
                </Label>
              )}
            />
          </div>
        </CardContent>
      </Card>

      {mutationError && (
        <p
          role="alert"
          className="rounded-md bg-destructive/10 px-3 py-2 text-xs text-destructive"
        >
          তথ্য সংরক্ষণ করা যায়নি: {getApiErrorMessage(mutationError)}
        </p>
      )}
      <div className="sticky bottom-2 z-10 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-900/5 bg-white/95 p-3 shadow-md backdrop-blur">
        <p className="hidden text-[10px] text-muted-foreground sm:block">
          {initialStudent
            ? "পরিবর্তন যাচাই করে সংরক্ষণ করুন"
            : "তথ্য যাচাই করে ভর্তি সম্পন্ন করুন"}
        </p>
        <div className="ml-auto flex flex-wrap justify-end gap-2">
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
            onClick={() => form.reset(initialValues)}
          >
            ফর্ম পরিষ্কার
          </Button>
          <Button
            type="submit"
            className="h-9 rounded-md"
            disabled={isPending || classes.isPending}
          >
            {isPending ? <LoaderCircle className="animate-spin" /> : <Save />}
            {isPending
              ? "সংরক্ষণ হচ্ছে…"
              : initialStudent
                ? "পরিবর্তন সংরক্ষণ"
                : "ভর্তি সম্পন্ন করুন"}
            <ArrowRight />
          </Button>
        </div>
      </div>
    </form>
  );
}
