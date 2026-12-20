"use client";

import { useDeferredValue, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  GraduationCap,
  Pencil,
  Search,
  Trash2,
  UsersRound,
} from "lucide-react";
import { getApiErrorMessage } from "@/server/api-client";
import { formatClassLabel } from "@/components/academic-ui";
import {
  classHooks,
  classSubjectHooks,
  subjectHooks,
  teacherHooks,
  useClassStats,
  useAcademicYearSettings,
  useAllAcademicYears,
} from "@/hooks/api-hooks";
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
const shifts = {
  morning: "সবায়ী",
  evening: "মাসায়ী",
  day: "দুপুর",
  night: "রাত",
} as const;

function StatCard({
  title,
  value,
  detail,
  icon: Icon,
}: {
  title: string;
  value: number | undefined;
  detail: string;
  icon: typeof BookOpen;
}) {
  return (
    <Card className="rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
      <CardContent className="p-3.5">
        <div className="flex items-start justify-between gap-2">
          <p className="text-[11px] font-medium text-muted-foreground">
            {title}
          </p>
          <span className="grid size-7 place-items-center rounded-md bg-emerald-100 text-primary">
            <Icon className="size-4" />
          </span>
        </div>
        <p className="mt-2 text-2xl font-bold leading-none text-emerald-950">
          {value === undefined ? "—" : numberFormat.format(value)}
        </p>
        <p className="mt-1.5 text-[9px] text-muted-foreground">{detail}</p>
      </CardContent>
    </Card>
  );
}

export function ClassesPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [shift, setShift] = useState("all");
  const [academicYear, setAcademicYear] = useState("all");
  const [academicYearInitialized, setAcademicYearInitialized] =
    useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleteAssignmentId, setDeleteAssignmentId] = useState<string | null>(
    null,
  );
  const [assignmentPage, setAssignmentPage] = useState(1);
  const [assignmentClassId, setAssignmentClassId] = useState("all");
  const [assignmentSubjectId, setAssignmentSubjectId] = useState("all");
  const [assignmentTeacherId, setAssignmentTeacherId] = useState("all");
  const deferredSearch = useDeferredValue(search.trim());
  const classes = classHooks.useList({
    page,
    limit: 10,
    q: deferredSearch || undefined,
    shift: shift === "all" ? undefined : shift,
    academicYear: academicYear === "all" ? undefined : academicYear,
  });
  const allClasses = classHooks.useList({ page: 1, limit: 100 });
  const academicYears = useAllAcademicYears();
  const academicYearSettings = useAcademicYearSettings();
  const stats = useClassStats();
  const assignments = classSubjectHooks.useList({
    page: assignmentPage,
    limit: 10,
    classId: assignmentClassId === "all" ? undefined : assignmentClassId,
    subjectId:
      assignmentSubjectId === "all" ? undefined : assignmentSubjectId,
    teacherId:
      assignmentTeacherId === "all" ? undefined : assignmentTeacherId,
  });
  const subjects = subjectHooks.useList({ page: 1, limit: 100 });
  const teachers = teacherHooks.useList({ page: 1, limit: 100 });
  const removeClass = classHooks.useDelete();
  const removeAssignment = classSubjectHooks.useDelete();
  const rows = classes.data?.data ?? [];
  const pagination = classes.data?.pagination;
  const years = useMemo(
    () => academicYears.data?.data ?? [],
    [academicYears.data?.data],
  );

  useEffect(() => {
    if (academicYearInitialized) return;
    const currentId = academicYearSettings.data?.currentAcademicYearId;
    if (!currentId) return;
    const current = years.find((year) => year.id === currentId);
    if (current) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setAcademicYear(current.name);
      setAcademicYearInitialized(true);
    }
  }, [
    academicYearInitialized,
    academicYearSettings.data?.currentAcademicYearId,
    years,
  ]);
  const subjectMap = new Map(
    (subjects.data?.data ?? []).map((item) => [item.id, item]),
  );
  const teacherMap = new Map(
    (teachers.data?.data ?? []).map((item) => [item.id, item]),
  );
  const classMap = new Map(
    (allClasses.data?.data ?? []).map((item) => [item.id, item]),
  );

  const resetFilters = () => {
    setPage(1);
    setSearch("");
    setShift("all");
    const currentId = academicYearSettings.data?.currentAcademicYearId;
    const current = years.find((year) => year.id === currentId);
    setAcademicYear(current?.name ?? "all");
  };

  return (
    <>
      <section className="mb-3 grid grid-cols-2 gap-2 xl:grid-cols-4">
        <StatCard
          title="মোট শ্রেণি"
          value={stats.data?.totalClasses}
          detail="সকল নিবন্ধিত শ্রেণি"
          icon={BookOpen}
        />
        <StatCard
          title="মোট শিক্ষার্থী"
          value={stats.data?.totalStudents}
          detail="সকল শ্রেণি মিলিয়ে"
          icon={UsersRound}
        />
        <StatCard
          title="বিষয় বরাদ্দ"
          value={stats.data?.subjectAssignments}
          detail="শ্রেণি-শিক্ষক বিষয় সংযোগ"
          icon={GraduationCap}
        />
        <StatCard
          title="নিবন্ধিত বিষয়"
          value={
            stats.data
              ? stats.data.generalSubjects +
                stats.data.islamicSubjects +
                stats.data.hifzSubjects
              : undefined
          }
          detail="সাধারণ, ইসলামি ও হিফজ"
          icon={BookOpen}
        />
      </section>

      <Card className="rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
        <CardContent className="space-y-3 p-3 sm:p-4">
          <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-[minmax(240px,1.5fr)_minmax(150px,0.65fr)_minmax(150px,0.65fr)]">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                placeholder="শ্রেণির নাম, সেকশন বা শিক্ষাবর্ষ খুঁজুন"
                aria-label="শ্রেণি খুঁজুন"
                className="h-9 rounded-md bg-white pl-9 text-xs"
              />
            </div>
            <Select
              value={shift}
              onValueChange={(value) => {
                setShift(value ?? "all");
                setPage(1);
              }}
            >
              <SelectTrigger className="h-9 w-full rounded-md bg-white text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">সকল শিফট</SelectItem>
                <SelectItem value="morning">সবায়ী</SelectItem>
                <SelectItem value="evening">মাসায়ী</SelectItem>
                <SelectItem value="day">দুপুর</SelectItem>
                <SelectItem value="night">রাত</SelectItem>
              </SelectContent>
            </Select>
            <Select
              value={academicYear}
              onValueChange={(value) => {
                setAcademicYear(value ?? "all");
                setPage(1);
              }}
            >
              <SelectTrigger className="h-9 w-full rounded-md bg-white text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">সকল শিক্ষাবর্ষ</SelectItem>
                {years.map((year) => (
                  <SelectItem key={year.id} value={year.name}>
                    {year.name}
                    {year.id === academicYearSettings.data?.currentAcademicYearId
                      ? " (চলতি)"
                      : ""}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-emerald-900/5 pt-3">
            <p className="text-[10px] text-muted-foreground">
              {pagination
                ? `${numberFormat.format(pagination.total)} টি শ্রেণি`
                : "শ্রেণির তালিকা"}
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
                render={<Link href="/classes/new" />}
                className="h-8 rounded-md text-[11px]"
              >
                <BookOpen /> নতুন শ্রেণি
              </Button>
            </div>
          </div>
          {classes.isError && (
            <p
              role="alert"
              className="rounded-md bg-destructive/10 px-3 py-2 text-xs text-destructive"
            >
              {getApiErrorMessage(classes.error)}
            </p>
          )}
          {removeClass.isError && (
            <p role="alert" className="text-xs text-destructive">
              {getApiErrorMessage(removeClass.error)}
            </p>
          )}
          <div className="overflow-hidden rounded-md border border-emerald-900/5">
            <Table className="min-w-160 text-[10px]">
              <TableHeader>
                <TableRow className="border-0 bg-[#e2f7ec] hover:bg-[#e2f7ec]">
                  <TableHead>রেকর্ড আইডি</TableHead>
                  <TableHead>শ্রেণির নাম / সেকশন</TableHead>
                  <TableHead>শিফট</TableHead>
                  <TableHead>শিক্ষাবর্ষ</TableHead>
                  <TableHead>তৈরির তারিখ</TableHead>
                  <TableHead className="text-right">কার্যক্রম</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {classes.isPending ? (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className="h-24 text-center text-muted-foreground"
                    >
                      তালিকা লোড হচ্ছে…
                    </TableCell>
                  </TableRow>
                ) : rows.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className="h-24 text-center text-muted-foreground"
                    >
                      কোনো শ্রেণি পাওয়া যায়নি
                    </TableCell>
                  </TableRow>
                ) : (
                  rows.map((item) => (
                    <TableRow
                      key={item.id}
                      className="odd:bg-white even:bg-[#f8fdf9]"
                    >
                      <TableCell className="font-mono text-primary">
                        {item.id.slice(0, 8).toUpperCase()}
                      </TableCell>
                      <TableCell className="font-semibold">
                        <Link
                          className="hover:text-primary hover:underline"
                          href={`/classes/${item.id}`}
                        >
                          {item.name}
                          {item.section ? ` · ${item.section}` : ""}
                        </Link>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="secondary"
                          className="border-0 bg-emerald-100 text-emerald-900"
                        >
                          {shifts[item.shift]}
                        </Badge>
                      </TableCell>
                      <TableCell>{item.academicYear}</TableCell>
                      <TableCell>
                        {item.createdAt
                          ? new Intl.DateTimeFormat("bn-BD", {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            }).format(new Date(item.createdAt))
                          : "—"}
                      </TableCell>
                      <TableCell>
                        <div className="flex justify-end gap-1">
                          <Button
                            permissionAction="update"
                            variant="ghost"
                            size="icon-sm"
                            aria-label="শ্রেণি সম্পাদনা"
                            render={<Link href={`/classes/${item.id}/edit`} />}
                          >
                            <BookOpen />
                          </Button>
                          <Button
                            permissionAction="update"
                            variant="ghost"
                            size="icon-sm"
                            aria-label="শ্রেণি মুছুন"
                            onClick={() => setDeleteId(item.id)}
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
          <div className="flex items-center justify-between pt-1">
            <p className="text-[10px] text-muted-foreground">
              পৃষ্ঠা {numberFormat.format(page)} /{" "}
              {numberFormat.format(Math.max(pagination?.pageCount ?? 0, 1))}
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                className="h-8 text-[10px]"
                disabled={page <= 1 || classes.isPending}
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
                  classes.isPending
                }
                onClick={() => setPage((current) => current + 1)}
              >
                পরের <ArrowRight />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="mt-3 rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
        <CardContent className="space-y-3 p-3 sm:p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold">শ্রেণি ও বিষয় বরাদ্দ</h2>
              <p className="text-[10px] text-muted-foreground">
                বিদ্যমান শ্রেণি, বিষয় ও শিক্ষক সংযোগ
              </p>
            </div>
            <Button
              permissionAction="create"
              render={<Link href="/classes/subjects/new" />}
              size="sm"
              className="h-8 rounded-md text-[10px]"
            >
              <GraduationCap /> বিষয় বরাদ্দ করুন
            </Button>
          </div>
          <div className="grid gap-2 sm:grid-cols-3">
            <Select
              value={assignmentClassId}
              itemToStringLabel={(value) => {
                if (value === "all") return "সকল শ্রেণি";
                const item = allClasses.data?.data.find(
                  (record) => record.id === value,
                );
                return item ? formatClassLabel(item) : "শ্রেণি নির্বাচন করুন";
              }}
              onValueChange={(value) => {
                setAssignmentClassId(value ?? "all");
                setAssignmentPage(1);
              }}
            >
              <SelectTrigger
                aria-label="শ্রেণি দিয়ে বরাদ্দ ফিল্টার"
                className="h-9 w-full rounded-md bg-white text-xs"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">সকল শ্রেণি</SelectItem>
                {(allClasses.data?.data ?? []).map((item) => (
                  <SelectItem key={item.id} value={item.id}>
                    {formatClassLabel(item)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={assignmentSubjectId}
              itemToStringLabel={(value) => {
                if (value === "all") return "সকল বিষয়";
                const item = subjects.data?.data.find(
                  (record) => record.id === value,
                );
                return item
                  ? item.code
                    ? `${item.name} · ${item.code}`
                    : item.name
                  : "বিষয় নির্বাচন করুন";
              }}
              onValueChange={(value) => {
                setAssignmentSubjectId(value ?? "all");
                setAssignmentPage(1);
              }}
            >
              <SelectTrigger
                aria-label="বিষয় দিয়ে বরাদ্দ ফিল্টার"
                className="h-9 w-full rounded-md bg-white text-xs"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">সকল বিষয়</SelectItem>
                {(subjects.data?.data ?? []).map((item) => (
                  <SelectItem key={item.id} value={item.id}>
                    {item.name} · {item.code}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={assignmentTeacherId}
              itemToStringLabel={(value) => {
                if (value === "all") return "সকল শিক্ষক";
                const item = teachers.data?.data.find(
                  (record) => record.id === value,
                );
                return item
                  ? `${item.nameBn} · ${item.designation}`
                  : "শিক্ষক নির্বাচন করুন";
              }}
              onValueChange={(value) => {
                setAssignmentTeacherId(value ?? "all");
                setAssignmentPage(1);
              }}
            >
              <SelectTrigger
                aria-label="শিক্ষক দিয়ে বরাদ্দ ফিল্টার"
                className="h-9 w-full rounded-md bg-white text-xs"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">সকল শিক্ষক</SelectItem>
                {(teachers.data?.data ?? []).map((item) => (
                  <SelectItem key={item.id} value={item.id}>
                    {item.nameBn}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex justify-end">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-7 text-[10px]"
              disabled={
                assignmentClassId === "all" &&
                assignmentSubjectId === "all" &&
                assignmentTeacherId === "all"
              }
              onClick={() => {
                setAssignmentClassId("all");
                setAssignmentSubjectId("all");
                setAssignmentTeacherId("all");
                setAssignmentPage(1);
              }}
            >
              ফিল্টার মুছুন
            </Button>
          </div>
          {removeAssignment.isError && (
            <p role="alert" className="text-xs text-destructive">
              {getApiErrorMessage(removeAssignment.error)}
            </p>
          )}
          {assignments.isError && (
            <p role="alert" className="text-xs text-destructive">
              {getApiErrorMessage(assignments.error)}
            </p>
          )}
          <div className="overflow-hidden rounded-md border border-emerald-900/5">
            <Table className="min-w-140 text-[10px]">
              <TableHeader>
                <TableRow className="border-0 bg-[#e2f7ec] hover:bg-[#e2f7ec]">
                  <TableHead>শ্রেণি</TableHead>
                  <TableHead>বিষয়</TableHead>
                  <TableHead>শিক্ষক</TableHead>
                  <TableHead className="text-right">কার্যক্রম</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {assignments.isPending ? (
                  <TableRow>
                    <TableCell
                      colSpan={4}
                      className="h-20 text-center text-muted-foreground"
                    >
                      বরাদ্দ লোড হচ্ছে…
                    </TableCell>
                  </TableRow>
                ) : (assignments.data?.data ?? []).length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={4}
                      className="h-20 text-center text-muted-foreground"
                    >
                      এই ফিল্টারে কোনো বিষয় বরাদ্দ নেই
                    </TableCell>
                  </TableRow>
                ) : (
                  assignments.data?.data.map((entry) => (
                    <TableRow key={entry.id}>
                      <TableCell>
                        {classMap.get(entry.classId)?.name ??
                          entry.classId.slice(0, 8)}
                      </TableCell>
                      <TableCell>
                        {subjectMap.get(entry.subjectId)?.name ??
                          entry.subjectId.slice(0, 8)}
                      </TableCell>
                      <TableCell>
                        {teacherMap.get(entry.teacherId)?.nameBn ??
                          teacherMap.get(entry.teacherId)?.name ??
                          entry.teacherId.slice(0, 8)}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          permissionAction="delete"
                          variant="ghost"
                          size="icon-sm"
                          aria-label="বরাদ্দ সম্পাদনা"
                          render={
                            <Link href={`/classes/subjects/${entry.id}/edit`} />
                          }
                        >
                          <Pencil />
                        </Button>
                        <Button
                          permissionAction="delete"
                          variant="ghost"
                          size="icon-sm"
                          aria-label="বরাদ্দ মুছুন"
                          onClick={() => setDeleteAssignmentId(entry.id)}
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
              পৃষ্ঠা {numberFormat.format(assignmentPage)} /{" "}
              {numberFormat.format(
                Math.max(assignments.data?.pagination.pageCount ?? 0, 1),
              )}
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                className="h-8 text-[10px]"
                disabled={assignmentPage <= 1 || assignments.isPending}
                onClick={() =>
                  setAssignmentPage((current) => Math.max(1, current - 1))
                }
              >
                <ArrowLeft /> আগের
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="h-8 text-[10px]"
                disabled={
                  !assignments.data ||
                  assignmentPage >= assignments.data.pagination.pageCount ||
                  assignments.isPending
                }
                onClick={() => setAssignmentPage((current) => current + 1)}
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
            <AlertDialogTitle>শ্রেণি মুছে ফেলবেন?</AlertDialogTitle>
            <AlertDialogDescription>
              শ্রেণির শিক্ষার্থী, উপস্থিতি, ফি ও পেমেন্টসহ সব সংশ্লিষ্ট বরাদ্দ
              স্থায়ীভাবে মুছে যাবে।
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>বাতিল</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={removeClass.isPending}
              onClick={() => {
                if (deleteId)
                  removeClass.mutate(deleteId, {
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
      <AlertDialog
        open={Boolean(deleteAssignmentId)}
        onOpenChange={(open) => {
          if (!open) setDeleteAssignmentId(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>বিষয় বরাদ্দ সরাবেন?</AlertDialogTitle>
            <AlertDialogDescription>
              এই শ্রেণি-শিক্ষক বিষয় সংযোগটি মুছে যাবে।
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>বাতিল</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={removeAssignment.isPending}
              onClick={() => {
                if (deleteAssignmentId)
                  removeAssignment.mutate(deleteAssignmentId, {
                    onSuccess: () => {
                      setDeleteAssignmentId(null);
                      if (
                        (assignments.data?.data.length ?? 0) === 1 &&
                        assignmentPage > 1
                      )
                        setAssignmentPage((current) => current - 1);
                    },
                  });
              }}
            >
              বরাদ্দ সরান
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
