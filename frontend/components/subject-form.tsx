"use client";

import type { z } from "zod";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, LoaderCircle, Save } from "lucide-react";
import { subjectHooks } from "@/hooks/api-hooks";
import { getApiErrorMessage } from "@/server/api-client";
import { subjectCreateSchema, type SubjectCreate } from "@/validators/academic";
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

const types: Record<SubjectCreate["type"], string> = {
  quran: "কুরআন",
  akaid: "আকাইদ",
  masayel: "মাসায়েল",
  sirat: "সীরাত",
  ferake_batila: "ফেরাকে বাতিলা",
  dua: "দুআ",
  bishoy_vittik_taleem: "বিষয়ভিত্তিক তা'লীম",
  tajbid_mashk: "তাজবিদ মাশক",
  darse_quran: "দরসে কুরআন",
  bishoy_vittik_muhajra: "বিষয়ভিত্তিক মুহাজারা",
  general: "সাধারণ (পুরোনো)",
  islamic: "ইসলামি (পুরোনো)",
  hifz: "হিফজ (পুরোনো)",
};
const newSubjectTypes: SubjectCreate["type"][] = [
  "quran",
  "akaid",
  "masayel",
  "sirat",
  "ferake_batila",
  "dua",
  "bishoy_vittik_taleem",
  "tajbid_mashk",
  "darse_quran",
  "bishoy_vittik_muhajra",
];
const legacySubjectTypes: SubjectCreate["type"][] = [
  "general",
  "islamic",
  "hifz",
];

export function SubjectForm({
  initialSubject,
}: {
  initialSubject?: SubjectCreate & { id: string };
}) {
  const router = useRouter();
  const createSubject = subjectHooks.useCreate();
  const updateSubject = subjectHooks.useUpdate();
  const defaultValues: SubjectCreate = initialSubject
    ? {
        name: initialSubject.name,
        code: initialSubject.code ?? "",
        type: initialSubject.type,
      }
    : { name: "", code: "", type: "quran" };
  const form = useForm<
    z.input<typeof subjectCreateSchema>,
    unknown,
    SubjectCreate
  >({
    resolver: zodResolver(subjectCreateSchema),
    defaultValues,
  });
  const selectedType = useWatch({ control: form.control, name: "type" });

  const onSubmit = (input: SubjectCreate) => {
    if (initialSubject) {
      updateSubject.mutate(
        { id: initialSubject.id, data: input },
        { onSuccess: () => router.push("/subjects") },
      );
      return;
    }
    createSubject.mutate(input, { onSuccess: () => router.push("/subjects") });
  };
  const error = createSubject.error ?? updateSubject.error;
  const pending = createSubject.isPending || updateSubject.isPending;

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
      <Card className="rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
        <CardHeader className="border-b border-emerald-900/5 px-4 py-3">
          <CardTitle className="text-sm font-bold">বিষয়ের তথ্য</CardTitle>
          <p className="text-[10px] text-muted-foreground">
            বিষয়ের নাম, ঐচ্ছিক কোড এবং ক্যাটাগরি দিন
          </p>
        </CardHeader>
        <CardContent className="grid gap-4 p-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="name">
              বিষয়ের নাম <span className="text-destructive">*</span>
            </Label>
            <Input
              id="name"
              placeholder="যেমন: কুরআন মাজিদ"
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
            <Label htmlFor="code">
              বিষয় কোড (ঐচ্ছিক)
            </Label>
            <Input
              id="code"
              placeholder="যেমন: QUR-101"
              className="h-9 rounded-md"
              aria-invalid={Boolean(form.formState.errors.code)}
              {...form.register("code")}
            />
            {form.formState.errors.code && (
              <p className="text-[10px] text-destructive">
                {form.formState.errors.code.message}
              </p>
            )}
          </div>
          <div className="space-y-1.5">
            <Label>
              বিষয় ক্যাটাগরি <span className="text-destructive">*</span>
            </Label>
            <Select
              value={selectedType}
              onValueChange={(value) => {
                if (value)
                  form.setValue("type", value as SubjectCreate["type"], {
                    shouldValidate: true,
                  });
              }}
            >
              <SelectTrigger className="h-9 w-full rounded-md">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {[
                  ...newSubjectTypes,
                  ...(initialSubject &&
                  legacySubjectTypes.includes(initialSubject.type)
                    ? [initialSubject.type]
                    : []),
                ].map((type) => (
                  <SelectItem key={type} value={type}>
                    {types[type]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {form.formState.errors.type && (
              <p className="text-[10px] text-destructive">
                {form.formState.errors.type.message}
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
        <Button permissionAction={initialSubject ? "update" : "create"} type="submit" className="h-9 rounded-md" disabled={pending}>
          {pending ? <LoaderCircle className="animate-spin" /> : <Save />}
          {pending
            ? "সংরক্ষণ হচ্ছে…"
            : initialSubject
              ? "পরিবর্তন সংরক্ষণ"
              : "বিষয় সংরক্ষণ"}
          <ArrowRight />
        </Button>
      </div>
    </form>
  );
}
