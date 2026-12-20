"use client";

import { useDeferredValue, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Eye,
  GraduationCap,
  House,
  Search,
  Trash2,
  UsersRound,
  UserRound,
  UserRoundCheck,
} from "lucide-react";
import { getApiErrorMessage } from "@/server/api-client";
import { classHooks, studentHooks, useStudentStats } from "@/hooks/api-hooks";
import { formatClassLabel } from "@/components/academic-ui";
import {
  AcademicYearFilter,
  useAcademicYearFilter,
} from "@/components/academic-year-filter";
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
const genderLabels = { male: "ছাত্র", female: "ছাত্রী" } as const;
const residenceLabels = {
  residential: "আবাসিক",
  non_residential: "অনাবাসিক",
} as const;

function SummaryCard({
  label,
  value,
  icon: Icon,
  detail,
}: {
  label: string;
  value: number | undefined;
  icon: typeof UsersRound;
  detail: string;
}) {
  return (
    <Card className="rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
      <CardContent className="p-3.5">
        <div className="flex items-start justify-between gap-2">
          <p className="text-[11px] font-medium text-muted-foreground">
            {label}
          </p>
          <span className="grid size-7 shrink-0 place-items-center rounded-md bg-emerald-100 text-primary">
            <Icon className="size-4" />
          </span>
        </div>
        <p className="mt-2 text-2xl font-bold leading-none text-emerald-950">
          {value === undefined ? "—" : numberFormat.format(value)}{" "}
          <span className="text-[10px] font-medium text-muted-foreground">
            জন
          </span>
        </p>
        <p className="mt-1.5 text-[9px] text-muted-foreground">{detail}</p>
      </CardContent>
    </Card>
  );
}

export function StudentsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [classId, setClassId] = useState("");
  const [gender, setGender] = useState("");
  const [residentialType, setResidentialType] = useState("");
  const [activeFilter, setActiveFilter] = useState("");
  const academicYear = useAcademicYearFilter();
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const query = useDeferredValue(search.trim());
  const students = studentHooks.useList({
    page,
    limit: 10,
    q: query || undefined,
    academicYear: academicYear.year === "all" ? undefined : academicYear.year,
    classId: classId || undefined,
    gender: gender || undefined,
    residentialType: residentialType || undefined,
    isActive: activeFilter ? activeFilter === "active" : undefined,
  });
  const stats = useStudentStats();
  const classes = classHooks.useList({ page: 1, limit: 100 });
  const yearClasses = (classes.data?.data ?? []).filter(
    (item) =>
      academicYear.year === "all" ||
      item.academicYear === academicYear.year,
  );
  const removeStudent = studentHooks.useDelete();
  const rows = students.data?.data ?? [];
  const pagination = students.data?.pagination;

  const resetFilters = () => {
    setPage(1);
    setSearch("");
    setClassId("");
    setGender("");
    setResidentialType("");
    setActiveFilter("");
  };

  return (
    <>
      <section className="mb-3 grid grid-cols-2 gap-2 xl:grid-cols-4">
        <SummaryCard
          label="মোট শিক্ষার্থী"
          value={stats.data?.total}
          icon={UsersRound}
          detail="সকল নিবন্ধিত শিক্ষার্থী"
        />
        <SummaryCard
          label="সক্রিয় শিক্ষার্থী"
          value={stats.data?.active}
          icon={UserRoundCheck}
          detail={`${numberFormat.format(stats.data?.inactive ?? 0)} জন নিষ্ক্রিয়`}
        />
        <SummaryCard
          label="আবাসিক শিক্ষার্থী"
          value={stats.data?.residential}
          icon={House}
          detail="আবাসিক হিসেবে নিবন্ধিত"
        />
        <SummaryCard
          label="অনাবাসিক শিক্ষার্থী"
          value={stats.data?.nonResidential}
          icon={GraduationCap}
          detail="অনাবাসিক হিসেবে নিবন্ধিত"
        />
      </section>

      <Card className="rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
        <CardContent className="space-y-3 p-3 sm:p-4">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-[minmax(220px,1.5fr)_repeat(5,minmax(130px,1fr))]">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                placeholder="নাম, আইডি, রোল বা অভিভাবক খুঁজুন"
                aria-label="শিক্ষার্থী খুঁজুন"
                className="h-9 rounded-md bg-white pl-9 text-xs"
              />
            </div>
            <AcademicYearFilter
              value={academicYear.year}
              years={academicYear.years}
              onChange={(value) => {
                academicYear.setYear(value);
                setClassId("");
                setPage(1);
              }}
              className="h-9 w-full rounded-md bg-white text-xs"
            />
            <Select
              value={classId || "all"}
              itemToStringLabel={(value) => {
                if (value === "all") return "সকল শ্রেণি";
                const selectedClass = yearClasses.find(
                  (item) => item.id === value,
                );
                return selectedClass
                  ? formatClassLabel(selectedClass)
                  : "শ্রেণি নির্বাচন করুন";
              }}
              onValueChange={(value) => {
                setClassId(value === "all" ? "" : (value ?? ""));
                setPage(1);
              }}
            >
              <SelectTrigger className="h-9 w-full rounded-md bg-white text-xs">
                <SelectValue placeholder="সকল শ্রেণি" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">সকল শ্রেণি</SelectItem>
                {yearClasses.map((item) => (
                  <SelectItem key={item.id} value={item.id}>
                    {formatClassLabel(item)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={gender || "all"}
              onValueChange={(value) => {
                setGender(value === "all" ? "" : (value ?? ""));
                setPage(1);
              }}
            >
              <SelectTrigger className="h-9 w-full rounded-md bg-white text-xs">
                <SelectValue placeholder="সকল লিঙ্গ" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">সকল লিঙ্গ</SelectItem>
                <SelectItem value="male">ছাত্র</SelectItem>
                <SelectItem value="female">ছাত্রী</SelectItem>
              </SelectContent>
            </Select>
            <Select
              value={residentialType || "all"}
              onValueChange={(value) => {
                setResidentialType(value === "all" ? "" : (value ?? ""));
                setPage(1);
              }}
            >
              <SelectTrigger className="h-9 w-full rounded-md bg-white text-xs">
                <SelectValue placeholder="সকল আবাসন" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">সকল আবাসন</SelectItem>
                <SelectItem value="residential">আবাসিক</SelectItem>
                <SelectItem value="non_residential">অনাবাসিক</SelectItem>
              </SelectContent>
            </Select>
            <Select
              value={activeFilter || "all"}
              onValueChange={(value) => {
                setActiveFilter(value === "all" ? "" : (value ?? ""));
                setPage(1);
              }}
            >
              <SelectTrigger className="h-9 w-full rounded-md bg-white text-xs">
                <SelectValue placeholder="সকল অবস্থা" />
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
                ? `${numberFormat.format(pagination.total)} জন শিক্ষার্থী`
                : "শিক্ষার্থীর তালিকা"}
            </p>
            <div className="flex items-center gap-2">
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
                render={<Link href="/students/new" />}
                className="h-8 rounded-md text-[11px]"
              >
                <UserRound className="size-4" /> নতুন ভর্তি
              </Button>
            </div>
          </div>

          {students.isError && (
            <p
              role="alert"
              className="flex items-center gap-2 rounded-md bg-destructive/10 px-3 py-2 text-xs text-destructive"
            >
              <AlertCircle className="size-4" />
              {getApiErrorMessage(students.error)}
            </p>
          )}
          {removeStudent.isError && (
            <p role="alert" className="text-xs text-destructive">
              {getApiErrorMessage(removeStudent.error)}
            </p>
          )}

          <div className="overflow-hidden rounded-md border border-emerald-900/5">
            <Table className="min-w-225 text-[10px]">
              <TableHeader>
                <TableRow className="border-0 bg-[#e2f7ec] hover:bg-[#e2f7ec]">
                  <TableHead>ছাত্র আইডি</TableHead>
                  <TableHead>শিক্ষার্থীর নাম</TableHead>
                  <TableHead>শ্রেণি / রোল</TableHead>
                  <TableHead>লিঙ্গ</TableHead>
                  <TableHead>আবাসন</TableHead>
                  <TableHead>অভিভাবক</TableHead>
                  <TableHead>ভর্তি তারিখ</TableHead>
                  <TableHead>অবস্থা</TableHead>
                  <TableHead className="text-right">কার্যক্রম</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {students.isPending ? (
                  <TableRow>
                    <TableCell
                      colSpan={9}
                      className="h-28 text-center text-muted-foreground"
                    >
                      তালিকা লোড হচ্ছে…
                    </TableCell>
                  </TableRow>
                ) : rows.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={9}
                      className="h-28 text-center text-muted-foreground"
                    >
                      কোনো শিক্ষার্থী পাওয়া যায়নি
                    </TableCell>
                  </TableRow>
                ) : (
                  rows.map((student) => {
                    const studentClass = classes.data?.data.find(
                      (item) => item.id === student.classId,
                    );
                    return (
                      <TableRow
                        key={student.id}
                        className="odd:bg-white even:bg-[#f8fdf9]"
                      >
                        <TableCell className="font-mono text-primary">
                          {student.studentId}
                        </TableCell>
                        <TableCell>
                          <span className="block font-semibold text-emerald-950">
                            {student.name}
                          </span>
                          <span className="text-[9px] text-muted-foreground">
                            {student.nameBn}
                          </span>
                        </TableCell>
                        <TableCell>
                          {studentClass
                            ? `${studentClass.name}${studentClass.section ? ` · ${studentClass.section}` : ""}`
                            : "—"}
                          <span className="ml-1 text-muted-foreground">
                            / {student.rollNumber ?? "—"}
                          </span>
                        </TableCell>
                        <TableCell>{genderLabels[student.gender]}</TableCell>
                        <TableCell>
                          <Badge
                            variant="secondary"
                            className="border-0 bg-emerald-100 text-[9px] text-emerald-900"
                          >
                            {residenceLabels[student.residentialType]}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <span className="block">{student.guardianName}</span>
                          <span className="text-[9px] text-muted-foreground">
                            {student.guardianPhone}
                          </span>
                        </TableCell>
                        <TableCell>
                          {new Intl.DateTimeFormat("bn-BD", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          }).format(new Date(student.admissionDate))}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="secondary"
                            className={
                              student.isActive
                                ? "border-0 bg-emerald-100 text-[9px] text-emerald-900"
                                : "border-0 bg-amber-100 text-[9px] text-amber-900"
                            }
                          >
                            {student.isActive ? "সক্রিয়" : "নিষ্ক্রিয়"}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex justify-end gap-1">
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              aria-label="শিক্ষার্থী দেখুন"
                              render={<Link href={`/students/${student.id}`} />}
                            >
                              <Eye />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              aria-label="শিক্ষার্থী মুছুন"
                              onClick={() => setDeleteId(student.id)}
                            >
                              <Trash2 />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <p className="text-[10px] text-muted-foreground">
              পৃষ্ঠা {numberFormat.format(page)} /{" "}
              {numberFormat.format(Math.max(pagination?.pageCount ?? 0, 1))}
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                className="h-8 rounded-md text-[10px]"
                disabled={page <= 1 || students.isPending}
                onClick={() => setPage((current) => Math.max(1, current - 1))}
              >
                <ArrowLeft /> আগের
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="h-8 rounded-md text-[10px]"
                disabled={
                  !pagination ||
                  page >= pagination.pageCount ||
                  students.isPending
                }
                onClick={() => setPage((current) => current + 1)}
              >
                পরের <ArrowRight />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <section className="mt-3 grid gap-2 md:grid-cols-3">
        <Card className="rounded-lg border-0 bg-[#e2f7ec] shadow-none">
          <CardContent className="p-3">
            <p className="text-[10px] text-muted-foreground">ছাত্র</p>
            <p className="mt-1 font-semibold">
              {numberFormat.format(stats.data?.male ?? 0)} জন ·{" "}
              {stats.data?.total
                ? `${Math.round((stats.data.male / stats.data.total) * 100)}%`
                : "0%"}
            </p>
          </CardContent>
        </Card>
        <Card className="rounded-lg border-0 bg-[#e2f7ec] shadow-none">
          <CardContent className="p-3">
            <p className="text-[10px] text-muted-foreground">ছাত্রী</p>
            <p className="mt-1 font-semibold">
              {numberFormat.format(stats.data?.female ?? 0)} জন ·{" "}
              {stats.data?.total
                ? `${Math.round((stats.data.female / stats.data.total) * 100)}%`
                : "0%"}
            </p>
          </CardContent>
        </Card>
        <Card className="rounded-lg border-0 bg-[#e2f7ec] shadow-none">
          <CardContent className="p-3">
            <p className="text-[10px] text-muted-foreground">
              সক্রিয় বনাম নিষ্ক্রিয়
            </p>
            <p className="mt-1 font-semibold">
              {numberFormat.format(stats.data?.active ?? 0)} সক্রিয় ·{" "}
              {numberFormat.format(stats.data?.inactive ?? 0)} নিষ্ক্রিয়
            </p>
          </CardContent>
        </Card>
      </section>

      <AlertDialog
        open={Boolean(deleteId)}
        onOpenChange={(open) => {
          if (!open) setDeleteId(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>শিক্ষার্থী মুছে ফেলবেন?</AlertDialogTitle>
            <AlertDialogDescription>
              এই শিক্ষার্থীর রেকর্ড স্থায়ীভাবে মুছে যাবে। সংশ্লিষ্ট রেকর্ড থাকলে
              ডাটাবেস মুছে ফেলা প্রত্যাখ্যান করতে পারে।
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>বাতিল</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={removeStudent.isPending}
              onClick={() => {
                if (deleteId)
                  removeStudent.mutate(deleteId, {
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
