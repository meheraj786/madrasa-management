"use client";

import { hostelRoomHooks } from "@/hooks/api-hooks";
import { getApiErrorMessage } from "@/server/api-client";
import { HostelRoomForm } from "@/components/hostel-room-form";

export function HostelRoomEditForm({ id }: { id: string }) {
  const query = hostelRoomHooks.useDetail(id);
  if (query.isPending)
    return (
      <p className="py-16 text-center text-sm text-muted-foreground">
        কক্ষের তথ্য লোড হচ্ছে…
      </p>
    );
  if (query.isError || !query.data)
    return (
      <p role="alert" className="py-16 text-center text-sm text-destructive">
        {query.isError ? getApiErrorMessage(query.error) : "কক্ষ পাওয়া যায়নি"}
      </p>
    );
  return <HostelRoomForm key={query.data.id} initialRoom={query.data} />;
}
