"use client";

import { subjectHooks } from "@/hooks/api-hooks";
import { getApiErrorMessage } from "@/server/api-client";
import { SubjectForm } from "@/components/subject-form";

export function SubjectEditForm({ id }: { id: string }) {
  const query = subjectHooks.useDetail(id);
  if (query.isPending)
    return (
      <p className="py-16 text-center text-sm text-muted-foreground">
        বিষয়ের তথ্য লোড হচ্ছে…
      </p>
    );
  if (query.isError || !query.data)
    return (
      <p role="alert" className="py-16 text-center text-sm text-destructive">
        {query.isError ? getApiErrorMessage(query.error) : "বিষয় পাওয়া যায়নি"}
      </p>
    );
  return <SubjectForm key={query.data.id} initialSubject={query.data} />;
}
