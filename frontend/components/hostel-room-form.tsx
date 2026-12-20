"use client";

import { useForm, useWatch, type SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, LoaderCircle, Save } from "lucide-react";
import { hostelRoomHooks } from "@/hooks/api-hooks";
import { getApiErrorMessage } from "@/server/api-client";
import {
  hostelRoomCreateSchema,
  type HostelRoomCreate,
} from "@/validators/hostel";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function HostelRoomForm({
  initialRoom,
}: {
  initialRoom?: HostelRoomCreate & { id: string };
}) {
  const router = useRouter();
  const createRoom = hostelRoomHooks.useCreate();
  const updateRoom = hostelRoomHooks.useUpdate();
  const defaultValues: HostelRoomCreate = initialRoom
    ? {
        roomNumber: initialRoom.roomNumber,
        capacity: initialRoom.capacity,
        floor: initialRoom.floor,
        isActive: initialRoom.isActive,
      }
    : { roomNumber: "", capacity: 1, floor: "", isActive: true };
  const form = useForm<
    z.input<typeof hostelRoomCreateSchema>,
    unknown,
    HostelRoomCreate
  >({ resolver: zodResolver(hostelRoomCreateSchema), defaultValues });
  const isActive = useWatch({ control: form.control, name: "isActive" });

  const onSubmit: SubmitHandler<HostelRoomCreate> = (input) => {
    if (initialRoom) {
      updateRoom.mutate(
        { id: initialRoom.id, data: input },
        { onSuccess: () => router.push("/hostel") },
      );
      return;
    }
    createRoom.mutate(input, { onSuccess: () => router.push("/hostel") });
  };
  const error = createRoom.error ?? updateRoom.error;
  const pending = createRoom.isPending || updateRoom.isPending;

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
      <Card className="rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
        <CardHeader className="border-b border-emerald-900/5 px-4 py-3">
          <CardTitle className="text-sm font-bold">কক্ষের তথ্য</CardTitle>
          <p className="text-[10px] text-muted-foreground">
            কক্ষ নম্বর, ধারণক্ষমতা এবং তলা দিন
          </p>
        </CardHeader>
        <CardContent className="grid gap-4 p-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="roomNumber">
              কক্ষ নম্বর <span className="text-destructive">*</span>
            </Label>
            <Input
              id="roomNumber"
              placeholder="যেমন: ১০১"
              className="h-9 rounded-md"
              aria-invalid={Boolean(form.formState.errors.roomNumber)}
              {...form.register("roomNumber")}
            />
            {form.formState.errors.roomNumber && (
              <p className="text-[10px] text-destructive">
                {form.formState.errors.roomNumber.message}
              </p>
            )}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="capacity">
              শয্যা ধারণক্ষমতা <span className="text-destructive">*</span>
            </Label>
            <Input
              id="capacity"
              type="number"
              min="1"
              step="1"
              className="h-9 rounded-md"
              aria-invalid={Boolean(form.formState.errors.capacity)}
              {...form.register("capacity", { valueAsNumber: true })}
            />
            {form.formState.errors.capacity && (
              <p className="text-[10px] text-destructive">
                {form.formState.errors.capacity.message}
              </p>
            )}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="floor">
              তলা <span className="text-destructive">*</span>
            </Label>
            <Input
              id="floor"
              placeholder="যেমন: ২য় তলা"
              className="h-9 rounded-md"
              aria-invalid={Boolean(form.formState.errors.floor)}
              {...form.register("floor")}
            />
            {form.formState.errors.floor && (
              <p className="text-[10px] text-destructive">
                {form.formState.errors.floor.message}
              </p>
            )}
          </div>
          <div className="flex items-center pt-6">
            <Checkbox
              id="isActive"
              checked={isActive ?? true}
              onCheckedChange={(checked) =>
                form.setValue("isActive", checked === true)
              }
            />
            <Label
              htmlFor="isActive"
              className="ml-2 cursor-pointer text-xs font-normal"
            >
              কক্ষ সক্রিয়
            </Label>
          </div>
        </CardContent>
      </Card>
      {error && (
        <p
          role="alert"
          className="rounded-md bg-destructive/10 px-3 py-2 text-xs text-destructive"
        >
          কক্ষ সংরক্ষণ করা যায়নি: {getApiErrorMessage(error)}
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
        <Button permissionAction={initialRoom ? "update" : "create"} type="submit" className="h-9 rounded-md" disabled={pending}>
          {pending ? <LoaderCircle className="animate-spin" /> : <Save />}
          {pending
            ? "সংরক্ষণ হচ্ছে…"
            : initialRoom
              ? "পরিবর্তন সংরক্ষণ"
              : "কক্ষ সংরক্ষণ"}
          <ArrowRight />
        </Button>
      </div>
    </form>
  );
}
