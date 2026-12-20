"use client";

import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Pencil,
  Trash2,
} from "lucide-react";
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

export const takaFormat = new Intl.NumberFormat("bn-BD", {
  maximumFractionDigits: 2,
});
export const numberFormat = new Intl.NumberFormat("bn-BD");

export const formatTaka = (amount: number) => `৳ ${takaFormat.format(amount)}`;
export const localDateTime = (value?: string) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (part: number) => String(part).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};
export const localDate = (date = new Date()) => {
  const pad = (part: number) => String(part).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};

export function FinancePagination({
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
        পৃষ্ঠা {numberFormat.format(page)} /{" "}
        {numberFormat.format(Math.max(pageCount, 1))}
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

export function FinanceMetric({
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
  tone?: "green" | "amber" | "red";
}) {
  const toneClass = {
    green: "bg-emerald-100 text-primary",
    amber: "bg-amber-100 text-amber-800",
    red: "bg-rose-100 text-rose-800",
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
        <p className="mt-2 text-xl font-bold text-emerald-950 sm:text-2xl">
          {value}
        </p>
        <p className="text-[9px] text-muted-foreground">{detail}</p>
      </CardContent>
    </Card>
  );
}

export function FinanceNotice({
  message,
  error = false,
}: {
  message: string;
  error?: boolean;
}) {
  return (
    <div
      role={error ? "alert" : "status"}
      className={`flex items-start gap-2 rounded-md px-3 py-2 text-xs ${
        error
          ? "bg-destructive/10 text-destructive"
          : "bg-emerald-50 text-emerald-900"
      }`}
    >
      {error && <AlertCircle className="mt-0.5 size-4 shrink-0" />}
      <span>{message}</span>
    </div>
  );
}

export function FinanceTableFrame({
  title,
  description,
  count,
  children,
}: {
  title: string;
  description: string;
  count: number;
  children: ReactNode;
}) {
  return (
    <Card className="rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
      <CardContent className="space-y-3 p-3 sm:p-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold">{title}</h2>
            <p className="text-[10px] text-muted-foreground">{description}</p>
          </div>
          <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-[10px] text-emerald-900">
            {numberFormat.format(count)}টি রেকর্ড
          </span>
        </div>
        {children}
      </CardContent>
    </Card>
  );
}

export function EmptyFinanceRows({ children }: { children: ReactNode }) {
  return (
    <div className="px-3 py-10 text-center text-xs text-muted-foreground">
      {children}
    </div>
  );
}

export function RecordActions({
  onEdit,
  onDelete,
  deleteOpen,
  onDeleteOpenChange,
  onConfirmDelete,
  deleting,
  title,
}: {
  onEdit: () => void;
  onDelete: () => void;
  deleteOpen: boolean;
  onDeleteOpenChange: (open: boolean) => void;
  onConfirmDelete: () => void;
  deleting: boolean;
  title: string;
}) {
  const canUpdate = useAdminPermission("update");
  const canDelete = useAdminPermission("delete");
  return (
    <div className="flex items-center justify-end gap-1">
      {canUpdate && <Button
        variant="ghost"
        size="icon-sm"
        aria-label={`${title} সম্পাদনা`}
        onClick={onEdit}
      >
        <Pencil />
      </Button>}
      {canDelete && <AlertDialog open={deleteOpen} onOpenChange={onDeleteOpenChange}>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={`${title} মুছুন`}
          onClick={onDelete}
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
              onClick={onConfirmDelete}
            >
              {deleting ? "মুছছে…" : "মুছে ফেলুন"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>}
    </div>
  );
}
