"use client";

import { useState, type ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { ArrowLeft, ArrowRight, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAdminPermission } from "@/components/admin-permission-context";
import { Card, CardContent } from "@/components/ui/card";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export const bnNumber = new Intl.NumberFormat("bn-BD");
const shiftLabels = {
  morning: "সবায়ী",
  evening: "মাসায়ী",
  day: "দুপুর",
  night: "রাত",
} as const;
export const formatClassLabel = (record?: {
  name: string;
  section?: string | null;
  shift: "morning" | "day" | "evening" | "night";
  academicYear: string;
}) =>
  record
    ? [
        record.name,
        record.section,
        record.shift ? shiftLabels[record.shift] : null,
        record.academicYear,
      ]
        .filter(Boolean)
        .join(" · ")
    : "ক্লাস তথ্য নেই";
export const formatDate = (value: string) =>
  new Intl.DateTimeFormat("bn-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(`${value.slice(0, 10)}T00:00:00`));
export const localDate = (date = new Date()) => {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};
export const localDateTime = (value?: string) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (part: number) => String(part).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};
export const minutesFromTime = (value: string) => {
  const [hours, minutes] = value.split(":").map(Number);
  return hours * 60 + minutes;
};

export function AcademicMetric({
  title,
  value,
  detail,
  icon: Icon,
  tone = "green",
}: {
  title: string;
  value: string;
  detail: string;
  icon: LucideIcon;
  tone?: "green" | "amber" | "blue";
}) {
  const toneClass = {
    green: "bg-emerald-100 text-primary",
    amber: "bg-amber-100 text-amber-800",
    blue: "bg-sky-100 text-sky-800",
  }[tone];
  return (
    <Card className="rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
      <CardContent className="p-3.5">
        <div className="flex items-start justify-between gap-2">
          <p className="text-[11px] text-muted-foreground">{title}</p>
          <span className={`grid size-7 place-items-center rounded-md ${toneClass}`}>
            <Icon className="size-4" aria-hidden="true" />
          </span>
        </div>
        <p className="mt-2 text-2xl font-bold text-emerald-950">{value}</p>
        <p className="text-[9px] text-muted-foreground">{detail}</p>
      </CardContent>
    </Card>
  );
}

export function AcademicNotice({
  children,
  error = false,
}: {
  children: ReactNode;
  error?: boolean;
}) {
  return (
    <p
      role={error ? "alert" : "status"}
      className={`rounded-md px-3 py-2 text-xs ${
        error
          ? "bg-destructive/10 text-destructive"
          : "bg-emerald-50 text-emerald-900"
      }`}
    >
      {children}
    </p>
  );
}

export function AcademicPagination({
  page,
  pageCount,
  onChange,
  disabled,
}: {
  page: number;
  pageCount: number;
  onChange: (page: number) => void;
  disabled?: boolean;
}) {
  return (
    <div className="flex items-center justify-between border-t border-emerald-900/10 pt-3">
      <p className="text-[10px] text-muted-foreground">
        পৃষ্ঠা {bnNumber.format(page)} /{" "}
        {bnNumber.format(Math.max(pageCount, 1))}
      </p>
      <div className="flex gap-2">
        <Button
          variant="outline"
          size="sm"
          disabled={page <= 1 || disabled}
          onClick={() => onChange(page - 1)}
        >
          <ArrowLeft /> আগের
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={page >= pageCount || disabled}
          onClick={() => onChange(page + 1)}
        >
          পরের <ArrowRight />
        </Button>
      </div>
    </div>
  );
}

export function AcademicRecordActions({
  label,
  onEdit,
  onDelete,
  deleting = false,
}: {
  label: string;
  onEdit: () => void;
  onDelete: () => void;
  deleting?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const canUpdate = useAdminPermission("update");
  const canDelete = useAdminPermission("delete");
  return (
    <div className="flex justify-end gap-1">
      {canUpdate && (
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={`${label} সম্পাদনা`}
          onClick={onEdit}
        >
          <Pencil />
        </Button>
      )}
      {canDelete && <AlertDialog open={open} onOpenChange={setOpen}>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={`${label} মুছুন`}
          onClick={() => setOpen(true)}
        >
          <Trash2 />
        </Button>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>রেকর্ডটি মুছবেন?</AlertDialogTitle>
            <AlertDialogDescription>
              এই কাজটি পূর্বাবস্থায় ফেরানো যাবে না।
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>বাতিল</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={deleting}
              onClick={() => {
                onDelete();
                setOpen(false);
              }}
            >
              {deleting ? "মুছছে…" : "মুছে ফেলুন"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>}
    </div>
  );
}
