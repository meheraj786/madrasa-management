"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useStudentProfile } from "@/hooks/api-hooks";
import { getApiErrorMessage } from "@/server/api-client";
import { StudentForm } from "@/components/student-form";
import { Button } from "@/components/ui/button";

export function StudentEditForm({ id }: { id: string }) {
  const profile = useStudentProfile(id);
  if (profile.isPending)
    return (
      <p className="py-16 text-center text-sm text-muted-foreground">
        শিক্ষার্থীর তথ্য লোড হচ্ছে…
      </p>
    );
  if (profile.isError || !profile.data)
    return (
      <div className="grid min-h-48 place-items-center gap-3 text-center">
        <p className="text-sm text-destructive">
          {profile.isError
            ? getApiErrorMessage(profile.error)
            : "শিক্ষার্থী পাওয়া যায়নি"}
        </p>
        <Button variant="outline" render={<Link href="/students" />}>
          <ArrowLeft /> ছাত্র তালিকা
        </Button>
      </div>
    );
  return (
    <StudentForm
      key={profile.data.student.id}
      initialStudent={profile.data.student}
    />
  );
}
