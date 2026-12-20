"use client";

import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, LoaderCircle, Save } from "lucide-react";
import {
  studentHostelHooks,
  useAllStudents,
  useAllStudentHostels,
  useHostelRooms,
} from "@/hooks/api-hooks";
import { getApiErrorMessage } from "@/server/api-client";
import {
  studentHostelCreateSchema,
  type StudentHostelCreate,
} from "@/validators/hostel";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function HostelAllocationForm({
  initialAllocation,
}: {
  initialAllocation?: StudentHostelCreate & { id: string };
}) {
  const router = useRouter();
  const students = useAllStudents();
  const allocations = useAllStudentHostels();
  const roomOptions = useHostelRooms({ page: 1, limit: 100, isActive: true });
  const createAllocation = studentHostelHooks.useCreate();
  const updateAllocation = studentHostelHooks.useUpdate();
  const defaultValues: StudentHostelCreate = initialAllocation
    ? {
        studentId: initialAllocation.studentId,
        roomId: initialAllocation.roomId,
        bedNumber: initialAllocation.bedNumber,
        allocatedDate: initialAllocation.allocatedDate,
        releaseDate: initialAllocation.releaseDate,
        isActive: initialAllocation.isActive,
      }
    : {
        studentId: "",
        roomId: "",
        bedNumber: "",
        allocatedDate: "",
        releaseDate: null,
        isActive: true,
      };
  const form = useForm<StudentHostelCreate>({
    resolver: zodResolver(studentHostelCreateSchema),
    defaultValues,
  });
  const studentId = useWatch({ control: form.control, name: "studentId" });
  const roomId = useWatch({ control: form.control, name: "roomId" });
  const active = useWatch({ control: form.control, name: "isActive" });
  const availableRooms = (roomOptions.data?.data ?? []).filter(
    (room) =>
      room.allocations < room.capacity ||
      (initialAllocation?.isActive && room.id === initialAllocation.roomId),
  );
  const assignedStudentIds = new Set(
    (allocations.data?.data ?? [])
      .filter(
        (allocation) =>
          allocation.isActive && allocation.id !== initialAllocation?.id,
      )
      .map((allocation) => allocation.studentId),
  );
  const residentialStudents = (students.data?.data ?? []).filter(
    (student) =>
      student.isActive &&
      student.residentialType === "residential" &&
      (student.id === initialAllocation?.studentId ||
        !assignedStudentIds.has(student.id)),
  );

  const onSubmit = (input: StudentHostelCreate) => {
    if (initialAllocation) {
      updateAllocation.mutate(
        { id: initialAllocation.id, data: input },
        { onSuccess: () => router.push("/hostel") },
      );
      return;
    }
    createAllocation.mutate(input, { onSuccess: () => router.push("/hostel") });
  };
  const error =
    createAllocation.error ??
    updateAllocation.error ??
    students.error ??
    allocations.error ??
    roomOptions.error;
  const pending = createAllocation.isPending || updateAllocation.isPending;

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
      <Card className="rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
        <CardHeader className="border-b border-emerald-900/5 px-4 py-3">
          <CardTitle className="text-sm font-bold">
            শিক্ষার্থী ও কক্ষ বরাদ্দ
          </CardTitle>
          <p className="text-[10px] text-muted-foreground">
            সক্রিয় শিক্ষার্থী এবং খালি ধারণক্ষমতার কক্ষ বেছে নিন
          </p>
        </CardHeader>
        <CardContent className="grid gap-4 p-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label>
              শিক্ষার্থী <span className="text-destructive">*</span>
            </Label>
            <Select
              value={studentId || "empty"}
              itemToStringLabel={(value) => {
                if (value === "empty") return "শিক্ষার্থী নির্বাচন করুন";
                const student = students.data?.data.find(
                  (item) => item.id === value,
                );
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
                {residentialStudents.map((student) => (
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
          <div className="space-y-1.5">
            <Label>
              কক্ষ <span className="text-destructive">*</span>
            </Label>
            <Select
              value={roomId || "empty"}
              itemToStringLabel={(value) => {
                if (value === "empty") return "কক্ষ নির্বাচন করুন";
                const room = availableRooms.find((item) => item.id === value);
                return room ? `কক্ষ ${room.roomNumber}` : "কক্ষ তথ্য নেই";
              }}
              onValueChange={(value) =>
                form.setValue(
                  "roomId",
                  value === "empty" ? "" : (value ?? ""),
                  { shouldValidate: true },
                )
              }
            >
              <SelectTrigger className="h-9 w-full rounded-md">
                <SelectValue placeholder="খালি কক্ষ নির্বাচন করুন">
                  {roomId && roomId !== "empty"
                    ? `কক্ষ ${
                        availableRooms.find((room) => room.id === roomId)
                          ?.roomNumber ?? ""
                      }`
                    : undefined}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="empty">কক্ষ নির্বাচন করুন</SelectItem>
                {availableRooms.map((room) => (
                  <SelectItem key={room.id} value={room.id}>
                    কক্ষ {room.roomNumber} · {room.floor} · {room.allocations}/
                    {room.capacity}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {form.formState.errors.roomId && (
              <p className="text-[10px] text-destructive">
                কক্ষ নির্বাচন আবশ্যক
              </p>
            )}
            {roomOptions.isError && (
              <p className="text-[10px] text-destructive">
                কক্ষের তালিকা লোড করা যায়নি
              </p>
            )}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="bedNumber">
              বেড নম্বর <span className="text-destructive">*</span>
            </Label>
            <Input
              id="bedNumber"
              placeholder="যেমন: B-12"
              className="h-9 rounded-md"
              aria-invalid={Boolean(form.formState.errors.bedNumber)}
              {...form.register("bedNumber")}
            />
            {form.formState.errors.bedNumber && (
              <p className="text-[10px] text-destructive">
                {form.formState.errors.bedNumber.message}
              </p>
            )}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="allocatedDate">
              বরাদ্দের তারিখ <span className="text-destructive">*</span>
            </Label>
            <Input
              id="allocatedDate"
              type="date"
              className="h-9 rounded-md"
              aria-invalid={Boolean(form.formState.errors.allocatedDate)}
              {...form.register("allocatedDate")}
            />
            {form.formState.errors.allocatedDate && (
              <p className="text-[10px] text-destructive">
                {form.formState.errors.allocatedDate.message}
              </p>
            )}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="releaseDate">মুক্তির তারিখ</Label>
            <Input
              id="releaseDate"
              type="date"
              className="h-9 rounded-md"
              {...form.register("releaseDate", {
                setValueAs: (value) => value || null,
              })}
            />
            <p className="text-[9px] text-muted-foreground">
              এখনও কক্ষ ছাড়েনি হলে ফাঁকা রাখুন
            </p>
          </div>
          <div className="flex items-center pt-6">
            <Checkbox
              id="isActive"
              checked={active ?? true}
              onCheckedChange={(checked) =>
                form.setValue("isActive", checked === true)
              }
            />
            <Label
              htmlFor="isActive"
              className="ml-2 cursor-pointer text-xs font-normal"
            >
              বরাদ্দ সক্রিয়
            </Label>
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
        <Button
          permissionAction={initialAllocation ? "update" : "create"}
          type="submit"
          className="h-9 rounded-md"
          disabled={
            pending ||
            students.isPending ||
            allocations.isPending ||
            roomOptions.isPending
          }
        >
          {pending ? <LoaderCircle className="animate-spin" /> : <Save />}
          {pending
            ? "সংরক্ষণ হচ্ছে…"
            : initialAllocation
              ? "পরিবর্তন সংরক্ষণ"
              : "বরাদ্দ সংরক্ষণ"}
          <ArrowRight />
        </Button>
      </div>
    </form>
  );
}
