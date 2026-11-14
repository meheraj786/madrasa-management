"use client";

import { classHooks } from "@/hooks/api-hooks";
import { getApiErrorMessage } from "@/server/api-client";
import { ClassForm } from "@/components/class-form";

export function ClassEditForm({ id }: { id: string }) {
  const query = classHooks.useDetail(id);
  if (query.isPending)
    return (
      <p className="py-16 text-center text-sm text-muted-foreground">
        শ্রেণির তথ্য লোড হচ্ছে…
      </p>
    );
  if (query.isError || !query.data)
    return (
      <p role="alert" className="py-16 text-center text-sm text-destructive">
        {query.isError ? getApiErrorMessage(query.error) : "শ্রেণি পাওয়া যায়নি"}
      </p>
    );
  return <ClassForm key={query.data.id} initialClass={query.data} />;
}
