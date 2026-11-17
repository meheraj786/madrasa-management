"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Coffee,
  MoonStar,
  Search,
  Trash2,
  Utensils,
  UsersRound,
} from "lucide-react";
import { getApiErrorMessage } from "@/server/api-client";
import {
  mealAttendanceHooks,
  mealPlanHooks,
  useAllClasses,
  useMealAttendance,
  useMealPlans,
  useMealStats,
} from "@/hooks/api-hooks";
import { localDate } from "@/components/academic-ui";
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
const mealNames = {
  breakfast: "সকালের নাস্তা",
  lunch: "দুপুরের খাবার",
  dinner: "রাতের খাবার",
} as const;
const mealIcons = {
  breakfast: Coffee,
  lunch: Utensils,
  dinner: MoonStar,
} as const;
const dateSubscribe = () => () => {};
const getTodayIso = () => localDate();
const formatDate = (value: string) =>
  new Intl.DateTimeFormat("bn-BD", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(`${value}T00:00:00`));

function Metric({
  title,
  value,
  note,
  icon: Icon,
  tone = "green",
}: {
  title: string;
  value: number | undefined;
  note: string;
  icon: typeof Utensils;
  tone?: "green" | "amber" | "red";
}) {
  const color = {
    green: "bg-emerald-100 text-primary",
    amber: "bg-amber-100 text-amber-800",
    red: "bg-rose-100 text-rose-800",
  }[tone];
  return (
    <Card className="rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
      <CardContent className="p-3.5">
        <div className="flex items-start justify-between gap-2">
          <p className="text-[11px] text-muted-foreground">{title}</p>
          <span
            className={`grid size-7 place-items-center rounded-md ${color}`}
          >
            <Icon className="size-4" />
          </span>
        </div>
        <p className="mt-2 text-2xl font-bold text-emerald-950">
          {value === undefined ? "—" : numberFormat.format(value)}
        </p>
        <p className="text-[9px] text-muted-foreground">{note}</p>
      </CardContent>
    </Card>
  );
}

export function MealsPage() {
  const today = useSyncExternalStore(dateSubscribe, getTodayIso, () => "");
  const [date, setDate] = useState("");
  const [mealType, setMealType] = useState("all");
  const [classId, setClassId] = useState("all");
  const [planPage, setPlanPage] = useState(1);
  const [attendancePage, setAttendancePage] = useState(1);
  const [search, setSearch] = useState("");
  const [deletePlanId, setDeletePlanId] = useState<string | null>(null);
  const [deleteAttendanceId, setDeleteAttendanceId] = useState<string | null>(
    null,
  );
  const selectedDate = date || today;
  const plans = useMealPlans({
    page: planPage,
    limit: 10,
    date: selectedDate || undefined,
    mealType: mealType === "all" ? undefined : mealType,
  });
  const attendance = useMealAttendance({
    page: attendancePage,
    limit: 10,
    date: selectedDate || undefined,
    mealType: mealType === "all" ? undefined : mealType,
    classId: classId === "all" ? undefined : classId,
    q: search.trim() || undefined,
  });
  const classes = useAllClasses();
  const stats = useMealStats(selectedDate);
  const removePlan = mealPlanHooks.useDelete();
  const removeAttendance = mealAttendanceHooks.useDelete();
  const planRows = plans.data?.data ?? [];
  const attendanceRows = attendance.data?.data ?? [];

  return (
    <>
      <section className="mb-3 grid grid-cols-2 gap-2 xl:grid-cols-4">
        <Metric
          title="আজকের খাবার পরিকল্পনা (ঐচ্ছিক)"
          value={stats.data?.plannedMeals}
          note={selectedDate ? formatDate(selectedDate) : "তারিখ নির্বাচন করুন"}
          icon={CalendarDays}
        />
        <Metric
          title="খাবার গ্রহণ করেছেন"
          value={stats.data?.eaten}
          note="নথিভুক্ত eaten রেকর্ড"
          icon={CheckCircle2}
        />
        <Metric
          title="খাবার বাদ দিয়েছেন"
          value={stats.data?.skipped}
          note="নথিভুক্ত skipped রেকর্ড"
          icon={Clock3}
          tone="amber"
        />
        <Metric
          title="অনুপস্থিত"
          value={stats.data?.absent}
          note="নথিভুক্ত absent রেকর্ড"
          icon={UsersRound}
          tone="red"
        />
      </section>

      <Card className="mb-3 rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
        <CardContent className="flex flex-wrap items-end justify-between gap-3 p-3 sm:p-4">
          <div className="grid w-full gap-2 sm:w-auto sm:grid-cols-2 lg:grid-cols-3">
            <div className="space-y-1">
              <label
                htmlFor="mealDate"
                className="text-[10px] text-muted-foreground"
              >
                তারিখ
              </label>
              <Input
                id="mealDate"
                type="date"
                value={date || today}
                onChange={(event) => {
                  setDate(event.target.value);
                  setPlanPage(1);
                  setAttendancePage(1);
                }}
                className="h-9 rounded-md bg-white text-xs"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] text-muted-foreground">
                খাবারের ধরন
              </label>
              <Select
                value={mealType}
                itemToStringLabel={(value) => {
                  if (value === "all") return "সকল খাবার";
                  return mealNames[value as keyof typeof mealNames] ?? value;
                }}
                onValueChange={(value) => {
                  setMealType(value ?? "all");
                  setPlanPage(1);
                  setAttendancePage(1);
                }}
              >
                <SelectTrigger className="h-9 w-full rounded-md bg-white text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">সকল খাবার</SelectItem>
                  <SelectItem value="breakfast">সকালের নাস্তা</SelectItem>
                  <SelectItem value="lunch">দুপুরের খাবার</SelectItem>
                  <SelectItem value="dinner">রাতের খাবার</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] text-muted-foreground">
                শ্রেণি
              </label>
              <Select
                value={classId}
                disabled={classes.isPending}
                itemToStringLabel={(value) => {
                  if (value === "all") return "সকল শ্রেণি";
                  const selectedClass = classes.data?.data.find(
                    (item) => item.id === value,
                  );
                  return selectedClass
                    ? `${selectedClass.name}${selectedClass.section ? ` · ${selectedClass.section}` : ""} · ${selectedClass.academicYear}`
                    : "শ্রেণি তথ্য নেই";
                }}
                onValueChange={(value) => {
                  setClassId(value ?? "all");
                  setAttendancePage(1);
                }}
              >
                <SelectTrigger className="h-9 w-full rounded-md bg-white text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">সকল শ্রেণি</SelectItem>
                  {(classes.data?.data ?? []).map((item) => (
                    <SelectItem key={item.id} value={item.id}>
                      {item.name}
                      {item.section ? ` · ${item.section}` : ""} ·{" "}
                      {item.academicYear}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              className="h-9 rounded-md text-[10px]"
              render={<Link href="/meals/attendance/new" />}
            >
              <CheckCircle2 /> হাজিরা নথিভুক্ত
            </Button>
            <Button
              size="sm"
              className="h-9 rounded-md text-[10px]"
              render={<Link href="/meals/plans/new" />}
            >
              <Utensils /> ঐচ্ছিক খাবার পরিকল্পনা
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card className="mb-3 rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
        <CardContent className="space-y-3 p-3 sm:p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold">দৈনিক খাবার পরিকল্পনা</h2>
              <p className="text-[10px] text-muted-foreground">
                পরিকল্পিত মেনু এবং নথিভুক্ত উপস্থিতি
              </p>
            </div>
            <Badge
              variant="secondary"
              className="border-0 bg-emerald-100 text-emerald-900"
            >
              {selectedDate ? formatDate(selectedDate) : "তারিখ লোড হচ্ছে"}
            </Badge>
          </div>
          {plans.isError && (
            <p
              role="alert"
              className="rounded-md bg-destructive/10 px-3 py-2 text-xs text-destructive"
            >
              {getApiErrorMessage(plans.error)}
            </p>
          )}
          <div className="grid gap-2 md:grid-cols-3">
            {plans.isPending ? (
              <p className="col-span-full py-10 text-center text-xs text-muted-foreground">
                খাবার পরিকল্পনা লোড হচ্ছে…
              </p>
            ) : planRows.length === 0 ? (
              <p className="col-span-full py-10 text-center text-xs text-muted-foreground">
                এই তারিখে কোনো খাবার পরিকল্পনা নেই
              </p>
            ) : (
              planRows.map((plan) => {
                const Icon = mealIcons[plan.mealType];
                const counts = plan.mealAttendances;
                return (
                  <Card
                    key={plan.id}
                    className="rounded-md border-0 bg-[#eaf9f0] shadow-none ring-1 ring-emerald-900/5"
                  >
                    <CardContent className="space-y-3 p-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="grid size-8 place-items-center rounded-md bg-emerald-200 text-primary">
                            <Icon className="size-4" />
                          </span>
                          <div>
                            <h3 className="text-xs font-semibold">
                              {mealNames[plan.mealType]}
                            </h3>
                            <p className="text-[9px] text-muted-foreground">
                              {formatDate(plan.date)}
                            </p>
                          </div>
                        </div>
                        <div className="flex gap-1">
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label="পরিকল্পনা সম্পাদনা"
                            render={
                              <Link href={`/meals/plans/${plan.id}/edit`} />
                            }
                          >
                            <Utensils />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label="পরিকল্পনা মুছুন"
                            onClick={() => setDeletePlanId(plan.id)}
                          >
                            <Trash2 />
                          </Button>
                        </div>
                      </div>
                      <p className="min-h-10 text-xs leading-5 text-emerald-950">
                        {plan.menu}
                      </p>
                      <div className="grid grid-cols-3 gap-1 border-t border-emerald-900/10 pt-2 text-center">
                        <div>
                          <p className="text-[9px] text-muted-foreground">
                            গ্রহণ
                          </p>
                          <p className="text-xs font-bold">
                            {numberFormat.format(counts.eaten)}
                          </p>
                        </div>
                        <div>
                          <p className="text-[9px] text-muted-foreground">
                            বাদ
                          </p>
                          <p className="text-xs font-bold">
                            {numberFormat.format(counts.skipped)}
                          </p>
                        </div>
                        <div>
                          <p className="text-[9px] text-muted-foreground">
                            অনুপস্থিত
                          </p>
                          <p className="text-xs font-bold">
                            {numberFormat.format(counts.absent)}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })
            )}
          </div>
          <div className="flex items-center justify-between">
            <p className="text-[10px] text-muted-foreground">
              পরিকল্পনা পৃষ্ঠা {numberFormat.format(planPage)} /{" "}
              {numberFormat.format(
                Math.max(plans.data?.pagination.pageCount ?? 0, 1),
              )}
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                className="h-8 text-[10px]"
                disabled={planPage <= 1 || plans.isPending}
                onClick={() =>
                  setPlanPage((current) => Math.max(1, current - 1))
                }
              >
                <ArrowLeft /> আগের
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="h-8 text-[10px]"
                disabled={
                  !plans.data || planPage >= plans.data.pagination.pageCount
                }
                onClick={() => setPlanPage((current) => current + 1)}
              >
                পরের <ArrowRight />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
        <CardContent className="space-y-3 p-3 sm:p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold">খাবার উপস্থিতির রেকর্ড</h2>
              <p className="text-[10px] text-muted-foreground">
                শিক্ষার্থীভিত্তিক খাবার গ্রহণ, বাদ দেওয়া এবং অনুপস্থিতির তালিকা
              </p>
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setAttendancePage(1);
                }}
                placeholder="শিক্ষার্থী বা আইডি খুঁজুন"
                aria-label="খাবার উপস্থিতিতে শিক্ষার্থী খুঁজুন"
                className="h-9 rounded-md bg-white pl-9 text-xs"
              />
            </div>
          </div>
          {attendance.isError && (
            <p
              role="alert"
              className="rounded-md bg-destructive/10 px-3 py-2 text-xs text-destructive"
            >
              {getApiErrorMessage(attendance.error)}
            </p>
          )}
          {classes.isError && (
            <p role="alert" className="text-xs text-destructive">
              শ্রেণির তালিকা লোড করা যায়নি: {getApiErrorMessage(classes.error)}
            </p>
          )}
          {removePlan.isError && (
            <p role="alert" className="text-xs text-destructive">
              {getApiErrorMessage(removePlan.error)}
            </p>
          )}
          {removeAttendance.isError && (
            <p role="alert" className="text-xs text-destructive">
              {getApiErrorMessage(removeAttendance.error)}
            </p>
          )}
          <div className="overflow-hidden rounded-md border border-emerald-900/5">
            <Table className="min-w-140 text-[10px]">
              <TableHeader>
                <TableRow className="border-0 bg-[#e2f7ec] hover:bg-[#e2f7ec]">
                  <TableHead>তারিখ</TableHead>
                  <TableHead>শিক্ষার্থী</TableHead>
                  <TableHead>খাবার</TableHead>
                  <TableHead>মেনু</TableHead>
                  <TableHead>অবস্থা</TableHead>
                  <TableHead className="text-right">কার্যক্রম</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {attendance.isPending ? (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className="h-24 text-center text-muted-foreground"
                    >
                      উপস্থিতি লোড হচ্ছে…
                    </TableCell>
                  </TableRow>
                ) : attendanceRows.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className="h-24 text-center text-muted-foreground"
                    >
                      কোনো উপস্থিতির রেকর্ড নেই
                    </TableCell>
                  </TableRow>
                ) : (
                  attendanceRows.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell>{formatDate(row.date)}</TableCell>
                      <TableCell>
                        <span className="block font-semibold">
                          {row.student.nameBn}
                        </span>
                        <span className="text-[9px] text-muted-foreground">
                          {row.student.studentId}
                        </span>
                      </TableCell>
                      <TableCell>{mealNames[row.mealType]}</TableCell>
                      <TableCell className="max-w-48 truncate">
                        {row.mealPlan?.menu ?? "—"}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="secondary"
                          className={
                            row.status === "eaten"
                              ? "border-0 bg-emerald-100 text-emerald-900"
                              : row.status === "skipped"
                                ? "border-0 bg-amber-100 text-amber-900"
                                : "border-0 bg-rose-100 text-rose-900"
                          }
                        >
                          {row.status === "eaten"
                            ? "গ্রহণ করেছেন"
                            : row.status === "skipped"
                              ? "বাদ দিয়েছেন"
                              : "অনুপস্থিত"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label="উপস্থিতি সম্পাদনা"
                          render={
                            <Link href={`/meals/attendance/${row.id}/edit`} />
                          }
                        >
                          <Utensils />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label="রেকর্ড মুছুন"
                          onClick={() => setDeleteAttendanceId(row.id)}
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
              উপস্থিতি পৃষ্ঠা {numberFormat.format(attendancePage)} /{" "}
              {numberFormat.format(
                Math.max(attendance.data?.pagination.pageCount ?? 0, 1),
              )}
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                className="h-8 text-[10px]"
                disabled={attendancePage <= 1 || attendance.isPending}
                onClick={() =>
                  setAttendancePage((current) => Math.max(1, current - 1))
                }
              >
                <ArrowLeft /> আগের
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="h-8 text-[10px]"
                disabled={
                  !attendance.data ||
                  attendancePage >= attendance.data.pagination.pageCount
                }
                onClick={() => setAttendancePage((current) => current + 1)}
              >
                পরের <ArrowRight />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <AlertDialog
        open={Boolean(deletePlanId)}
        onOpenChange={(open) => {
          if (!open) setDeletePlanId(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>খাবার পরিকল্পনা মুছবেন?</AlertDialogTitle>
            <AlertDialogDescription>
              পরিকল্পনার সঙ্গে উপস্থিতি রেকর্ড যুক্ত থাকলে ডাটাবেস মুছে ফেলা
              প্রত্যাখ্যান করতে পারে।
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>বাতিল</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={removePlan.isPending}
              onClick={() => {
                if (deletePlanId)
                  removePlan.mutate(deletePlanId, {
                    onSuccess: () => setDeletePlanId(null),
                  });
              }}
            >
              মুছে ফেলুন
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <AlertDialog
        open={Boolean(deleteAttendanceId)}
        onOpenChange={(open) => {
          if (!open) setDeleteAttendanceId(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>উপস্থিতি রেকর্ড মুছবেন?</AlertDialogTitle>
            <AlertDialogDescription>
              এই শিক্ষার্থীর খাবার উপস্থিতি রেকর্ড মুছে যাবে।
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>বাতিল</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={removeAttendance.isPending}
              onClick={() => {
                if (deleteAttendanceId)
                  removeAttendance.mutate(deleteAttendanceId, {
                    onSuccess: () => setDeleteAttendanceId(null),
                  });
              }}
            >
              রেকর্ড মুছুন
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
