"use client";

import { Controller, useForm, type SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  LoaderCircle,
  Save,
  UserRound,
} from "lucide-react";
import { teacherHooks } from "@/hooks/api-hooks";
import { getApiErrorMessage } from "@/server/api-client";
import { teacherCreateSchema, type TeacherCreate } from "@/validators/academic";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function TeacherForm() {
  const router = useRouter();
  const createTeacher = teacherHooks.useCreate();
  const form = useForm<
    z.input<typeof teacherCreateSchema>,
    unknown,
    TeacherCreate
  >({
    resolver: zodResolver(teacherCreateSchema),
    defaultValues: {
      teacherId: "",
      name: "",
      nameBn: "",
      phone: "",
      email: "",
      designation: "",
      joiningDate: "",
      salary: "",
      isActive: true,
    },
  });

  const onSubmit: SubmitHandler<TeacherCreate> = (input) => {
    createTeacher.mutate(input, {
      onSuccess: () => router.push("/teachers"),
    });
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
      <Card className="rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
        <CardHeader className="flex-row items-center gap-2.5 border-b border-emerald-900/5 px-4 py-3">
          <span className="grid size-8 place-items-center rounded-md bg-primary text-primary-foreground">
            <UserRound className="size-4" />
          </span>
          <div>
            <CardTitle className="text-sm font-bold">
              ব্যক্তিগত তথ্য ও যোগাযোগ
            </CardTitle>
            <p className="mt-0.5 text-[10px] text-muted-foreground">
              তারকাচিহ্নিত তথ্যগুলো আবশ্যক
            </p>
          </div>
        </CardHeader>
        <CardContent className="grid gap-x-4 gap-y-4 p-4 sm:grid-cols-2 xl:grid-cols-3">
          <div className="space-y-1.5">
            <Label htmlFor="teacherId">
              শিক্ষক আইডি <span className="text-destructive">*</span>
            </Label>
            <Input
              id="teacherId"
              placeholder="MTI-T-01"
              className="h-9 rounded-md"
              aria-invalid={Boolean(form.formState.errors.teacherId)}
              {...form.register("teacherId")}
            />
            <FieldError message={form.formState.errors.teacherId?.message} />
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
            <Label htmlFor="phone">
              মোবাইল নম্বর <span className="text-destructive">*</span>
            </Label>
            <Input
              id="phone"
              type="tel"
              placeholder="01XXXXXXXXX"
              className="h-9 rounded-md"
              aria-invalid={Boolean(form.formState.errors.phone)}
              {...form.register("phone")}
            />
            <FieldError message={form.formState.errors.phone?.message} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="email">ইমেইল</Label>
            <Input
              id="email"
              type="email"
              placeholder="teacher@example.com"
              className="h-9 rounded-md"
              aria-invalid={Boolean(form.formState.errors.email)}
              {...form.register("email", {
                setValueAs: (value) =>
                  typeof value === "string" && value.trim()
                    ? value.trim()
                    : null,
              })}
            />
            <FieldError
              message={
                form.formState.errors.email?.message as string | undefined
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="designation">
              পদবি <span className="text-destructive">*</span>
            </Label>
            <Input
              id="designation"
              placeholder="যেমন: সিনিয়র শিক্ষক"
              className="h-9 rounded-md"
              aria-invalid={Boolean(form.formState.errors.designation)}
              {...form.register("designation")}
            />
            <FieldError message={form.formState.errors.designation?.message} />
          </div>
        </CardContent>
      </Card>

      <Card className="rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
        <CardHeader className="border-b border-emerald-900/5 px-4 py-3">
          <CardTitle className="text-sm font-bold">চাকরি ও বেতন</CardTitle>
          <p className="text-[10px] text-muted-foreground">
            যোগদানের তারিখ এবং মাসিক বেতন নথিভুক্ত করুন
          </p>
        </CardHeader>
        <CardContent className="grid gap-x-4 gap-y-4 p-4 sm:grid-cols-2 xl:grid-cols-3">
          <div className="space-y-1.5">
            <Label htmlFor="joiningDate">
              যোগদানের তারিখ <span className="text-destructive">*</span>
            </Label>
            <Input
              id="joiningDate"
              type="date"
              className="h-9 rounded-md"
              aria-invalid={Boolean(form.formState.errors.joiningDate)}
              {...form.register("joiningDate")}
            />
            <FieldError message={form.formState.errors.joiningDate?.message} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="salary">
              মাসিক বেতন (টাকা) <span className="text-destructive">*</span>
            </Label>
            <Input
              id="salary"
              type="number"
              min="0"
              step="0.01"
              placeholder="15000"
              className="h-9 rounded-md"
              aria-invalid={Boolean(form.formState.errors.salary)}
              {...form.register("salary", { valueAsNumber: true })}
            />
            <FieldError
              message={
                form.formState.errors.salary?.message as string | undefined
              }
            />
          </div>
          <div className="flex items-center pt-5">
            <Controller
              control={form.control}
              name="isActive"
              render={({ field }) => (
                <Checkbox
                  id="isActive"
                  checked={field.value ?? true}
                  onCheckedChange={(checked) =>
                    field.onChange(checked === true)
                  }
                />
              )}
            />
            <Label
              htmlFor="isActive"
              className="ml-2 cursor-pointer text-xs font-normal"
            >
              শিক্ষক সক্রিয় আছেন
            </Label>
          </div>
        </CardContent>
      </Card>

      {createTeacher.isError && (
        <p
          role="alert"
          className="rounded-md bg-destructive/10 px-3 py-2 text-xs text-destructive"
        >
          শিক্ষক সংরক্ষণ করা যায়নি: {getApiErrorMessage(createTeacher.error)}
        </p>
      )}
      <div className="sticky bottom-2 z-10 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-900/5 bg-white/95 p-3 shadow-md backdrop-blur">
        <p className="hidden text-[10px] text-muted-foreground sm:block">
          তথ্য যাচাই করে শিক্ষক যুক্ত করুন
        </p>
        <div className="ml-auto flex gap-2">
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
            onClick={() => form.reset()}
          >
            ফর্ম পরিষ্কার
          </Button>
          <Button
            permissionAction="create"
            type="submit"
            className="h-9 rounded-md"
            disabled={createTeacher.isPending}
          >
            {createTeacher.isPending ? (
              <LoaderCircle className="animate-spin" />
            ) : (
              <Save />
            )}
            {createTeacher.isPending ? "সংরক্ষণ হচ্ছে…" : "শিক্ষক সংরক্ষণ"}
            <ArrowRight />
          </Button>
        </div>
      </div>
    </form>
  );
}

function FieldError({ message }: { message?: string }) {
  return message ? (
    <p className="text-[10px] text-destructive">{message}</p>
  ) : null;
}
