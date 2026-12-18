"use client";

import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  GraduationCap,
  Phone,
  UserRound,
  Wallet,
} from "lucide-react";
import {
  classSubjectHooks,
  teacherHooks,
  useAllClasses,
  useAllExpenses,
  useAllSubjects,
} from "@/hooks/api-hooks";
import { getApiErrorMessage } from "@/server/api-client";
import type { ExpenseCreate } from "@/validators/finance";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const salaryFormat = new Intl.NumberFormat("bn-BD", {
  style: "currency",
  currency: "BDT",
  maximumFractionDigits: 0,
});
const shiftLabels = {
  morning: "সবায়ী",
  day: "দুপুর",
  evening: "মাসায়ী",
  night: "রাত",
} as const;
const paymentLabels: Record<string, string> = {
  cash: "নগদ",
  bkash: "বিকাশ",
  nagad: "নগদ (Nagad)",
  bank: "ব্যাংক",
};
const monthFormat = new Intl.DateTimeFormat("bn-BD", {
  month: "long",
  year: "numeric",
});
const dateFormat = new Intl.DateTimeFormat("bn-BD", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

export function TeacherDetailPage({ id }: { id: string }) {
  const teacherQuery = teacherHooks.useDetail(id);
  const assignmentsQuery = classSubjectHooks.useList({
    page: 1,
    limit: 100,
    teacherId: id,
  });
  const classesQuery = useAllClasses();
  const subjectsQuery = useAllSubjects();
  const expensesQuery = useAllExpenses();

  if (teacherQuery.isPending) {
    return (
      <div className="grid min-h-[45vh] place-items-center text-sm text-muted-foreground">
        শিক্ষকের তথ্য লোড হচ্ছে…
      </div>
    );
  }
  if (teacherQuery.isError || !teacherQuery.data) {
    return (
      <Card className="rounded-lg border-0 shadow-none ring-1 ring-rose-900/10">
        <CardContent className="flex flex-col items-center gap-3 p-8 text-center">
          <p className="text-sm font-semibold text-destructive">
            {teacherQuery.isError
              ? getApiErrorMessage(teacherQuery.error)
              : "শিক্ষক পাওয়া যায়নি"}
          </p>
          <Button variant="outline" render={<Link href="/teachers" />}>
            <ArrowLeft /> শিক্ষক তালিকায় ফিরুন
          </Button>
        </CardContent>
      </Card>
    );
  }

  const teacher = teacherQuery.data;
  const assignments = assignmentsQuery.data?.data ?? [];
  const classes = classesQuery.data?.data ?? [];
  const subjects = subjectsQuery.data?.data ?? [];
  const classMap = new Map(classes.map((item) => [item.id, item]));
  const subjectMap = new Map(subjects.map((item) => [item.id, item]));
  const assignmentsError =
    assignmentsQuery.error ?? classesQuery.error ?? subjectsQuery.error;
  const salaryExpenses = (expensesQuery.data?.data ?? [])
    .filter(
      (expense: ExpenseCreate & { id: string }) =>
        expense.category === "salary" && expense.teacherId === id,
    )
    .sort(
      (a, b) =>
        (b.salaryMonth ?? "").localeCompare(a.salaryMonth ?? "") ||
        b.expenseDate.localeCompare(a.expenseDate),
    );
  const totalSalaryPaid = salaryExpenses.reduce(
    (sum, expense) => sum + Number(expense.amount),
    0,
  );

  return (
    <div className="space-y-3">
      <Button
        variant="ghost"
        size="sm"
        className="h-8 text-xs"
        render={<Link href="/teachers" />}
      >
        <ArrowLeft /> শিক্ষক তালিকা
      </Button>

      <Card className="overflow-hidden rounded-lg border-0 bg-linear-to-r from-[#d8f6e5] to-[#f7fffa] shadow-none ring-1 ring-emerald-900/5">
        <CardContent className="flex flex-wrap items-center justify-between gap-4 p-4 sm:p-5">
          <div className="flex min-w-0 items-center gap-3.5">
            <div className="grid size-14 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground">
              <span className="text-2xl font-bold">
                {(teacher.nameBn || teacher.name).slice(0, 1)}
              </span>
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-bold text-emerald-950">
                  {teacher.nameBn || teacher.name}
                </h2>
                <Badge
                  className={
                    teacher.isActive
                      ? "border-0 bg-emerald-100 text-emerald-900"
                      : "border-0 bg-amber-100 text-amber-900"
                  }
                >
                  {teacher.isActive ? "সক্রিয়" : "নিষ্ক্রিয়"}
                </Badge>
              </div>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {teacher.name}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-emerald-900/75">
                <span className="font-mono">{teacher.teacherId}</span>
                <span className="flex items-center gap-1">
                  <UserRound className="size-3" />
                  {teacher.designation}
                </span>
                <span className="flex items-center gap-1">
                  <Phone className="size-3" />
                  {teacher.phone}
                </span>
                {teacher.email && <span>{teacher.email}</span>}
              </div>
            </div>
          </div>
          <div className="rounded-md bg-white/80 px-3 py-2">
            <p className="text-[9px] text-muted-foreground">মাসিক বেতন</p>
            <p className="text-sm font-bold text-emerald-950">
              {salaryFormat.format(Number(teacher.salary))}
            </p>
          </div>
        </CardContent>
      </Card>

      <Card className="rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
        <CardHeader className="px-4 pb-2 pt-3">
          <CardTitle className="flex items-center gap-2 text-sm">
            <BookOpen className="size-4 text-primary" />
            শ্রেণি ও বিষয় বরাদ্দ
          </CardTitle>
          <p className="text-[10px] text-muted-foreground">
            এই শিক্ষক যে শ্রেণিগুলোতে যে বিষয় পড়ান
          </p>
        </CardHeader>
        <CardContent className="space-y-3 px-4 pb-4 pt-0">
          {assignmentsError && (
            <p role="alert" className="text-xs text-destructive">
              {getApiErrorMessage(assignmentsError)}
            </p>
          )}
          {assignmentsQuery.isPending ||
          classesQuery.isPending ||
          subjectsQuery.isPending ? (
            <div className="py-10 text-center text-xs text-muted-foreground">
              বিষয় বরাদ্দ লোড হচ্ছে…
            </div>
          ) : assignments.length === 0 ? (
            <div className="rounded-md bg-emerald-50 px-3 py-8 text-center text-xs text-muted-foreground">
              এই শিক্ষকের কোনো শ্রেণি ও বিষয় বরাদ্দ নেই।
            </div>
          ) : (
            <div className="overflow-x-auto rounded-md border border-emerald-900/10">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>শ্রেণি</TableHead>
                    <TableHead>বিষয়</TableHead>
                    <TableHead>বিষয় কোড</TableHead>
                    <TableHead>শিফট/শিক্ষাবর্ষ</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {assignments.map((assignment) => {
                    const classRecord = classMap.get(assignment.classId);
                    const subject = subjectMap.get(assignment.subjectId);
                    return (
                      <TableRow key={assignment.id}>
                        <TableCell className="text-xs font-semibold">
                          <span className="flex items-center gap-1.5">
                            <GraduationCap className="size-3 text-primary" />
                            {classRecord
                              ? `${classRecord.name}${classRecord.section ? ` · ${classRecord.section}` : ""}`
                              : "শ্রেণি তথ্য নেই"}
                          </span>
                        </TableCell>
                        <TableCell className="text-xs">
                          {subject?.name ?? "বিষয় তথ্য নেই"}
                        </TableCell>
                        <TableCell className="font-mono text-xs">
                          {subject?.code ?? "—"}
                        </TableCell>
                        <TableCell className="text-xs">
                          {classRecord
                            ? `${shiftLabels[classRecord.shift]} · ${classRecord.academicYear}`
                            : "—"}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
        <CardHeader className="flex-row items-center justify-between gap-3 px-4 pb-2 pt-3">
          <div>
            <CardTitle className="flex items-center gap-2 text-sm">
              <Wallet className="size-4 text-primary" />
              বেতন পরিশোধের তালিকা
            </CardTitle>
            <p className="mt-1 text-[10px] text-muted-foreground">
              মোট নথিভুক্ত বেতন: {salaryFormat.format(totalSalaryPaid)}
            </p>
          </div>
          <Badge variant="secondary">{salaryExpenses.length}টি</Badge>
        </CardHeader>
        <CardContent className="px-4 pb-4 pt-0">
          {expensesQuery.isError ? (
            <p role="alert" className="py-6 text-center text-xs text-destructive">
              {getApiErrorMessage(expensesQuery.error)}
            </p>
          ) : expensesQuery.isPending ? (
            <div className="py-8 text-center text-xs text-muted-foreground">
              বেতনের তথ্য লোড হচ্ছে…
            </div>
          ) : salaryExpenses.length === 0 ? (
            <div className="rounded-md bg-emerald-50 px-3 py-8 text-center text-xs text-muted-foreground">
              এই শিক্ষকের কোনো বেতন পরিশোধের রেকর্ড নেই।
            </div>
          ) : (
            <div className="overflow-x-auto rounded-md border border-emerald-900/10">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>বেতনের মাস</TableHead>
                    <TableHead>পরিশোধের তারিখ</TableHead>
                    <TableHead>মাধ্যম</TableHead>
                    <TableHead className="text-right">পরিমাণ</TableHead>
                    <TableHead>মন্তব্য</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {salaryExpenses.map((expense) => (
                    <TableRow key={expense.id}>
                      <TableCell className="text-xs font-semibold">
                        {expense.salaryMonth
                          ? monthFormat.format(
                              new Date(`${expense.salaryMonth}-01T00:00:00`),
                            )
                          : "মাস উল্লেখ নেই"}
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-xs">
                        {dateFormat.format(
                          new Date(`${expense.expenseDate.slice(0, 10)}T00:00:00`),
                        )}
                      </TableCell>
                      <TableCell className="text-xs">
                        {paymentLabels[expense.paymentMethod] ??
                          expense.paymentMethod}
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-right text-xs font-bold">
                        {salaryFormat.format(Number(expense.amount))}
                      </TableCell>
                      <TableCell className="max-w-48 truncate text-xs text-muted-foreground">
                        {expense.remarks || "—"}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
