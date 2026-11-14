"use client";

import { classSubjectHooks } from "@/hooks/api-hooks";
import { getApiErrorMessage } from "@/server/api-client";
import { ClassSubjectForm } from "@/components/class-subject-form";

export function ClassSubjectEditForm({ id }: { id: string }) {
  const query = classSubjectHooks.useDetail(id);
  if (query.isPending)
    return (
      <p className="py-16 text-center text-sm text-muted-foreground">
        বরাদ্দের তথ্য লোড হচ্ছে…
      </p>
    );
  if (query.isError || !query.data)
    return (
      <p role="alert" className="py-16 text-center text-sm text-destructive">
        {query.isError ? getApiErrorMessage(query.error) : "বরাদ্দ পাওয়া যায়নি"}
      </p>
    );
  return (
    <ClassSubjectForm key={query.data.id} initialAssignment={query.data} />
  );
}
