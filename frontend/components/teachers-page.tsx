"use client";

import { useDeferredValue, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Eye,
  Search,
  Trash2,
  UsersRound,
  Wallet,
} from "lucide-react";
import { getApiErrorMessage } from "@/server/api-client";
import { teacherHooks, useTeacherStats } from "@/hooks/api-hooks";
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
const moneyFormat = new Intl.NumberFormat("bn-BD", {
  style: "currency",
  currency: "BDT",
  maximumFractionDigits: 0,
});

function SummaryCard({
  label,
  value,
  detail,
  icon: Icon,
}: {
  label: string;
  value: string;
  detail: string;
  icon: typeof UsersRound;
}) {
  return (
    <Card className="rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
      <CardContent className="p-3.5">
        <div className="flex items-start justify-between gap-2">
          <p className="text-[11px] font-medium text-muted-foreground">
            {label}
          </p>
          <span className="grid size-7 place-items-center rounded-md bg-emerald-100 text-primary">
            <Icon className="size-4" />
          </span>
        </div>
        <p className="mt-2 text-2xl font-bold leading-none text-emerald-950">
          {value}
        </p>
        <p className="mt-1.5 text-[9px] text-muted-foreground">{detail}</p>
      </CardContent>
    </Card>
  );
}

export function TeachersPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [designation, setDesignation] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const deferredSearch = useDeferredValue(search.trim());
  const teachers = teacherHooks.useList({
    page,
    limit: 10,
    q: deferredSearch || undefined,
    designation: designation || undefined,
    isActive: activeFilter === "all" ? undefined : activeFilter === "active",
  });
  const stats = useTeacherStats();
  const removeTeacher = teacherHooks.useDelete();
  const rows = teachers.data?.data ?? [];
  const pagination = teachers.data?.pagination;

  const resetFilters = () => {
    setPage(1);
    setSearch("");
    setDesignation("");
    setActiveFilter("all");
  };

  return (
    <>
      <section className="mb-3 grid grid-cols-2 gap-2 xl:grid-cols-4">
        <SummaryCard
          label="মোট শিক্ষক"
          value={stats.data ? numberFormat.format(stats.data.total) : "—"}
          detail="সকল নিবন্ধিত শিক্ষক"
          icon={UsersRound}
        />
        <SummaryCard
          label="সক্রিয় শিক্ষক"
          value={stats.data ? numberFormat.format(stats.data.active) : "—"}
          detail={`${numberFormat.format(stats.data?.inactive ?? 0)} জন নিষ্ক্রিয়`}
          icon={UsersRound}
        />
        <SummaryCard
          label="বিষয় বরাদ্দ"
          value={
            stats.data
              ? numberFormat.format(stats.data.subjectAssignments)
              : "—"
          }
          detail="ক্লাস-শিক্ষক বিষয় সংযোগ"
          icon={BookOpen}
        />
        <SummaryCard
          label="মাসিক বেতন"
          value={
            stats.data ? moneyFormat.format(stats.data.monthlyPayroll) : "—"
          }
          detail="সক্রিয় শিক্ষকদের সম্মিলিত বেতন"
          icon={Wallet}
        />
      </section>

      <Card className="rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
        <CardContent className="space-y-3 p-3 sm:p-4">
          <div className="grid gap-2 sm:grid-cols-[minmax(220px,1fr)_minmax(180px,0.55fr)_minmax(160px,0.45fr)]">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                placeholder="নাম, শিক্ষক আইডি, ফোন বা ইমেইল খুঁজুন"
                aria-label="শিক্ষক খুঁজুন"
                className="h-9 rounded-md bg-white pl-9 text-xs"
              />
            </div>
            <Input
              value={designation}
              onChange={(event) => {
                setDesignation(event.target.value);
                setPage(1);
              }}
              placeholder="পদবি দিয়ে ফিল্টার"
              aria-label="পদবি দিয়ে ফিল্টার"
              className="h-9 rounded-md bg-white text-xs"
            />
            <Select
              value={activeFilter}
              onValueChange={(value) => {
                setActiveFilter(value ?? "all");
                setPage(1);
              }}
            >
              <SelectTrigger className="h-9 w-full rounded-md bg-white text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">সকল অবস্থা</SelectItem>
                <SelectItem value="active">সক্রিয়</SelectItem>
                <SelectItem value="inactive">নিষ্ক্রিয়</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-emerald-900/5 pt-3">
            <p className="text-[10px] text-muted-foreground">
              {pagination
                ? `${numberFormat.format(pagination.total)} জন শিক্ষক`
                : "শিক্ষক তালিকা"}
            </p>
            <div className="flex gap-2">
              <Button
                permissionAction="delete"
                variant="ghost"
                size="sm"
                className="h-8 text-[10px]"
                onClick={resetFilters}
              >
                ফিল্টার মুছুন
              </Button>
              <Button
                permissionAction="create"
                render={<Link href="/teachers/new" />}
                className="h-8 rounded-md text-[11px]"
              >
                <UsersRound /> নতুন শিক্ষক
              </Button>
            </div>
          </div>
          {teachers.isError && (
            <p
              role="alert"
              className="rounded-md bg-destructive/10 px-3 py-2 text-xs text-destructive"
            >
              {getApiErrorMessage(teachers.error)}
            </p>
          )}
          {removeTeacher.isError && (
            <p role="alert" className="text-xs text-destructive">
              {getApiErrorMessage(removeTeacher.error)}
            </p>
          )}
          <div className="overflow-hidden rounded-md border border-emerald-900/5">
            <Table className="min-w-212.5 text-[10px]">
              <TableHeader>
                <TableRow className="border-0 bg-[#e2f7ec] hover:bg-[#e2f7ec]">
                  <TableHead>শিক্ষক আইডি</TableHead>
                  <TableHead>শিক্ষকের নাম</TableHead>
                  <TableHead>পদবি</TableHead>
                  <TableHead>যোগাযোগ</TableHead>
                  <TableHead>যোগদানের তারিখ</TableHead>
                  <TableHead>মাসিক বেতন</TableHead>
                  <TableHead>অবস্থা</TableHead>
                  <TableHead className="text-right">কার্যক্রম</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {teachers.isPending ? (
                  <TableRow>
                    <TableCell
                      colSpan={8}
                      className="h-28 text-center text-muted-foreground"
                    >
                      তালিকা লোড হচ্ছে…
                    </TableCell>
                  </TableRow>
                ) : rows.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={8}
                      className="h-28 text-center text-muted-foreground"
                    >
                      কোনো শিক্ষক পাওয়া যায়নি
                    </TableCell>
                  </TableRow>
                ) : (
                  rows.map((teacher) => (
                    <TableRow
                      key={teacher.id}
                      className="odd:bg-white even:bg-[#f8fdf9]"
                    >
                      <TableCell className="font-mono text-primary">
                        {teacher.teacherId}
                      </TableCell>
                      <TableCell>
                        <Link
                          href={`/teachers/${teacher.id}`}
                          className="group"
                        >
                          <span className="block font-semibold text-emerald-950 group-hover:text-primary">
                            {teacher.nameBn}
                          </span>
                          <span className="text-[9px] text-muted-foreground">
                            {teacher.name}
                          </span>
                        </Link>
                      </TableCell>
                      <TableCell>{teacher.designation}</TableCell>
                      <TableCell>
                        <span className="block">{teacher.phone}</span>
                        <span className="text-[9px] text-muted-foreground">
                          {teacher.email ?? "ইমেইল নেই"}
                        </span>
                      </TableCell>
                      <TableCell>
                        {new Intl.DateTimeFormat("bn-BD", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        }).format(new Date(teacher.joiningDate))}
                      </TableCell>
                      <TableCell>
                        {moneyFormat.format(teacher.salary)}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="secondary"
                          className={
                            teacher.isActive
                              ? "border-0 bg-emerald-100 text-[9px] text-emerald-900"
                              : "border-0 bg-amber-100 text-[9px] text-amber-900"
                          }
                        >
                          {teacher.isActive ? "সক্রিয়" : "নিষ্ক্রিয়"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label="শিক্ষকের বিস্তারিত দেখুন"
                            title="বিস্তারিত দেখুন"
                            render={<Link href={`/teachers/${teacher.id}`} />}
                          >
                            <Eye />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label="শিক্ষক মুছুন"
                            onClick={() => setDeleteId(teacher.id)}
                          >
                            <Trash2 />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <p className="text-[10px] text-muted-foreground">
              পৃষ্ঠা {numberFormat.format(page)} /{" "}
              {numberFormat.format(Math.max(pagination?.pageCount ?? 0, 1))}
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                className="h-8 text-[10px]"
                disabled={page <= 1 || teachers.isPending}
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
                  teachers.isPending
                }
                onClick={() => setPage((current) => current + 1)}
              >
                পরের <ArrowRight />
              </Button>
            </div>
          </div>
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
            <AlertDialogTitle>শিক্ষক মুছে ফেলবেন?</AlertDialogTitle>
            <AlertDialogDescription>
              শিক্ষকের রেকর্ড মুছে যাবে। কোনো ক্লাসে বিষয় বরাদ্দ থাকলে ডাটাবেস
              মুছে ফেলা প্রত্যাখ্যান করতে পারে।
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>বাতিল</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={removeTeacher.isPending}
              onClick={() => {
                if (deleteId)
                  removeTeacher.mutate(deleteId, {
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
