"use client";

import { useDeferredValue, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  GraduationCap,
  Search,
  Trash2,
} from "lucide-react";
import { getApiErrorMessage } from "@/server/api-client";
import { subjectHooks, useSubjectStats } from "@/hooks/api-hooks";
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
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const numberFormat = new Intl.NumberFormat("bn-BD");
const types = {
  general: "সাধারণ (পুরোনো)",
  islamic: "ইসলামি (পুরোনো)",
  hifz: "হিফজ (পুরোনো)",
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
} as const;

function Summary({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: number | undefined;
  icon: typeof BookOpen;
}) {
  return (
    <Card className="rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
      <CardContent className="p-3.5">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[11px] text-muted-foreground">{label}</p>
          <span className="grid size-7 place-items-center rounded-md bg-emerald-100 text-primary">
            <Icon className="size-4" />
          </span>
        </div>
        <p className="mt-2 text-2xl font-bold text-emerald-950">
          {value === undefined ? "—" : numberFormat.format(value)}
        </p>
      </CardContent>
    </Card>
  );
}

export function SubjectsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [type, setType] = useState("all");
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const deferredSearch = useDeferredValue(search.trim());
  const subjects = subjectHooks.useList({
    page,
    limit: 10,
    q: deferredSearch || undefined,
    type: type === "all" ? undefined : type,
  });
  const stats = useSubjectStats();
  const removeSubject = subjectHooks.useDelete();
  const assignments = stats.data?.assignments;
  const rows = subjects.data?.data ?? [];
  const pagination = subjects.data?.pagination;

  const reset = () => {
    setPage(1);
    setSearch("");
    setType("all");
  };

  return (
    <>
      <section className="mb-3 grid grid-cols-2 gap-2 xl:grid-cols-4">
        <Summary label="মোট বিষয়" value={stats.data?.total} icon={BookOpen} />
        <Summary
          label="পুরোনো সাধারণ বিষয়"
          value={stats.data?.general}
          icon={BookOpen}
        />
        <Summary
          label="পুরোনো ইসলামি বিষয়"
          value={stats.data?.islamic}
          icon={GraduationCap}
        />
        <Summary label="পুরোনো হিফজ বিষয়" value={stats.data?.hifz} icon={BookOpen} />
      </section>
      <Card className="rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
        <CardContent className="space-y-3 p-3 sm:p-4">
          <div className="grid gap-2 sm:grid-cols-[minmax(240px,1fr)_minmax(180px,0.5fr)]">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                placeholder="বিষয়ের নাম বা কোড দিয়ে খুঁজুন"
                aria-label="বিষয় খুঁজুন"
                className="h-9 rounded-md bg-white pl-9 text-xs"
              />
            </div>
            <Select
              value={type}
              onValueChange={(value) => {
                setType(value ?? "all");
                setPage(1);
              }}
            >
              <SelectTrigger className="h-9 w-full rounded-md bg-white text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">সকল বিষয়</SelectItem>
                {Object.entries(types).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-emerald-900/5 pt-3">
            <p className="text-[10px] text-muted-foreground">
              {pagination
                ? `${numberFormat.format(pagination.total)} টি বিষয়`
                : "বিষয় তালিকা"}{" "}
              · {numberFormat.format(assignments ?? 0)} টি শ্রেণি বরাদ্দ
            </p>
            <div className="flex gap-2">
              <Button
                permissionAction="delete"
                variant="ghost"
                size="sm"
                className="h-8 text-[10px]"
                onClick={reset}
              >
                ফিল্টার মুছুন
              </Button>
              <Button
                permissionAction="create"
                render={<Link href="/subjects/new" />}
                className="h-8 rounded-md text-[11px]"
              >
                <BookOpen /> নতুন বিষয়
              </Button>
            </div>
          </div>
          {subjects.isError && (
            <p
              role="alert"
              className="rounded-md bg-destructive/10 px-3 py-2 text-xs text-destructive"
            >
              {getApiErrorMessage(subjects.error)}
            </p>
          )}
          {removeSubject.isError && (
            <p role="alert" className="text-xs text-destructive">
              {getApiErrorMessage(removeSubject.error)}
            </p>
          )}
          <div className="overflow-hidden rounded-md border border-emerald-900/5">
            <Table className="min-w-140 text-[10px]">
              <TableHeader>
                <TableRow className="border-0 bg-[#e2f7ec] hover:bg-[#e2f7ec]">
                  <TableHead>বিষয় কোড</TableHead>
                  <TableHead>বিষয়ের নাম</TableHead>
                  <TableHead>ধরন</TableHead>
                  <TableHead className="text-right">কার্যক্রম</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {subjects.isPending ? (
                  <TableRow>
                    <TableCell
                      colSpan={4}
                      className="h-24 text-center text-muted-foreground"
                    >
                      তালিকা লোড হচ্ছে…
                    </TableCell>
                  </TableRow>
                ) : rows.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={4}
                      className="h-24 text-center text-muted-foreground"
                    >
                      কোনো বিষয় পাওয়া যায়নি
                    </TableCell>
                  </TableRow>
                ) : (
                  rows.map((subject) => (
                    <TableRow
                      key={subject.id}
                      className="odd:bg-white even:bg-[#f8fdf9]"
                    >
                      <TableCell className="font-mono text-primary">
                        {subject.code || "—"}
                      </TableCell>
                      <TableCell className="font-semibold">
                        {subject.name}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="secondary"
                          className={
                            subject.type === "hifz"
                              ? "border-0 bg-amber-100 text-amber-900"
                              : "border-0 bg-emerald-100 text-emerald-900"
                          }
                        >
                          {types[subject.type]}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label="বিষয় সম্পাদনা"
                          render={
                            <Link href={`/subjects/${subject.id}/edit`} />
                          }
                        >
                          <BookOpen />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label="বিষয় মুছুন"
                          onClick={() => setDeleteId(subject.id)}
                        >
                          <Trash2 />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
          <div className="flex items-center justify-between">
            <p className="text-[10px] text-muted-foreground">
              পৃষ্ঠা {numberFormat.format(page)} /{" "}
              {numberFormat.format(Math.max(pagination?.pageCount ?? 0, 1))}
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                className="h-8 text-[10px]"
                disabled={page <= 1 || subjects.isPending}
                onClick={() => setPage((current) => Math.max(1, current - 1))}
              >
                <ArrowLeft /> আগের
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="h-8 text-[10px]"
                disabled={
                  !pagination ||
                  page >= pagination.pageCount ||
                  subjects.isPending
                }
                onClick={() => setPage((current) => current + 1)}
              >
                পরের <ArrowRight />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
      <Card className="mt-3 rounded-lg border-0 bg-[#e2f7ec] shadow-none">
        <CardContent className="flex flex-wrap items-center justify-between gap-2 p-3">
          <p className="text-xs font-medium">
            শ্রেণিভিত্তিক বিষয় বরাদ্দ পরিচালনা করুন
          </p>
          <Button
            variant="secondary"
            size="sm"
            className="h-8 text-[10px]"
            render={<Link href="/classes" />}
          >
            শ্রেণি ব্যবস্থাপনা <ArrowRight />
          </Button>
        </CardContent>
      </Card>
      <AlertDialog
        open={Boolean(deleteId)}
        onOpenChange={(open) => {
          if (!open) setDeleteId(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>বিষয় মুছে ফেলবেন?</AlertDialogTitle>
            <AlertDialogDescription>
              কোনো শ্রেণিতে বিষয়টি বরাদ্দ থাকলে ডাটাবেস মুছে ফেলা প্রত্যাখ্যান
              করতে পারে।
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>বাতিল</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={removeSubject.isPending}
              onClick={() => {
                if (deleteId)
                  removeSubject.mutate(deleteId, {
                    onSuccess: () => {
                      setDeleteId(null);
                      if (rows.length === 1 && page > 1)
                        setPage((current) => current - 1);
                    },
                  });
              }}
            >
              মুছে ফেলুন
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
