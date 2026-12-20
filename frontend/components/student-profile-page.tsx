"use client";

import Link from "next/link";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  CreditCard,
  GraduationCap,
  House,
  MapPin,
  Phone,
  UserRound,
} from "lucide-react";
import { useStudentProfile } from "@/hooks/api-hooks";
import { getApiErrorMessage } from "@/server/api-client";
import { formatClassLabel } from "@/components/academic-ui";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
const dateFormat = (date: string) =>
  new Intl.DateTimeFormat("bn-BD", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(date));
const feeLabels = {
  admission: "ভর্তি ফি",
  monthly: "মাসিক ফি",
  hostel: "আবাসিক ফি",
  exam: "পরীক্ষা ফি",
  other: "অন্যান্য",
} as const;
const residentialLevelLabels = {
  full_residential: "পূর্ণ আবাসিক",
  residential: "আবাসিক",
  partial_residential: "আংশিক আবাসিক",
} as const;
const ageGroupLabels = {
  child: "শিশু",
  adolescent: "কিশোর",
  young: "তরুণ",
  adult: "যুবক",
  middle_aged: "প্রৌঢ়",
  elderly: "প্রবীণ",
} as const;

function DetailLine({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon?: React.ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-emerald-900/5 py-2.5 last:border-0">
      <span className="flex shrink-0 items-center gap-1.5 text-[10px] text-muted-foreground">
        {icon}
        {label}
      </span>
      <span className="text-right text-xs font-medium text-emerald-950">
        {value || "—"}
      </span>
    </div>
  );
}

export function StudentProfilePage({ id }: { id: string }) {
  const profile = useStudentProfile(id);
  const data = profile.data;

  if (profile.isPending)
    return (
      <div className="grid min-h-[45vh] place-items-center text-sm text-muted-foreground">
        শিক্ষার্থীর তথ্য লোড হচ্ছে…
      </div>
    );
  if (profile.isError || !data)
    return (
      <Card className="rounded-lg border-0 shadow-none ring-1 ring-rose-900/10">
        <CardContent className="flex flex-col items-center gap-3 p-8 text-center">
          <p className="text-sm font-semibold text-destructive">
            {profile.isError
              ? getApiErrorMessage(profile.error)
              : "শিক্ষার্থী পাওয়া যায়নি"}
          </p>
          <Button variant="outline" render={<Link href="/students" />}>
            <ArrowLeft /> তালিকায় ফিরুন
          </Button>
        </CardContent>
      </Card>
    );

  const { student, enrollments, attendance, fees, hostel } = data;
  const statusClass = student.isActive
    ? "border-0 bg-emerald-100 text-emerald-900"
    : "border-0 bg-amber-100 text-amber-900";

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button
          variant="ghost"
          size="sm"
          className="h-8 text-xs"
          render={<Link href="/students" />}
        >
          <ArrowLeft /> ছাত্র তালিকা
        </Button>
        <Button
          permissionAction="update"
          variant="outline"
          size="sm"
          className="h-8 text-xs"
          render={<Link href={`/students/${student.id}/edit`} />}
        >
          তথ্য পরিবর্তন
        </Button>
      </div>

      <Card className="overflow-hidden rounded-lg border-0 bg-linear-to-r from-[#d8f6e5] to-[#f7fffa] shadow-none ring-1 ring-emerald-900/5">
        <CardContent className="flex flex-wrap items-center justify-between gap-4 p-4 sm:p-5">
          <div className="flex min-w-0 items-center gap-3.5">
            <div className="grid size-16 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground">
              <span className="text-2xl font-bold">
                {student.nameBn.slice(0, 1)}
              </span>
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-bold text-emerald-950">
                  {student.nameBn}
                </h2>
                <Badge className={statusClass}>
                  {student.isActive ? "সক্রিয়" : "নিষ্ক্রিয়"}
                </Badge>
              </div>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {student.name}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-emerald-900/75">
                <span className="font-mono">{student.studentId}</span>
                {enrollments.length ? (
                  enrollments.map((enrollment) => (
                    <span
                      key={enrollment.id}
                      className="flex items-center gap-1"
                    >
                  <GraduationCap className="size-3" />
                      {formatClassLabel(enrollment.class)} · রোল{" "}
                      {enrollment.rollNumber}
                    </span>
                  ))
                ) : (
                  <span>কোনো শ্রেণিতে ভর্তি নয়</span>
                )}
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:min-w-70">
            <div className="rounded-md bg-white/80 px-3 py-2">
              <p className="text-[9px] text-muted-foreground">উপস্থিতি</p>
              <p className="text-sm font-bold text-primary">
                {numberFormat.format(attendance.totals.percentage)}%
              </p>
            </div>
            <div className="rounded-md bg-white/80 px-3 py-2">
              <p className="text-[9px] text-muted-foreground">মোট হাজিরা</p>
              <p className="text-sm font-bold">
                {numberFormat.format(attendance.totals.total)} দিন
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <section className="grid gap-3 lg:grid-cols-3">
        <Card className="rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
          <CardHeader className="px-4 pb-0 pt-3">
            <CardTitle className="flex items-center gap-2 text-sm">
              <UserRound className="size-4 text-primary" /> ব্যক্তিগত তথ্য
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-3 pt-2">
            <DetailLine
              label="জন্ম তারিখ"
              value={dateFormat(student.dateOfBirth)}
              icon={<CalendarDays className="size-3" />}
            />
            <DetailLine
              label="লিঙ্গ"
              value={student.gender === "male" ? "ছাত্র" : "ছাত্রী"}
            />
            <DetailLine
              label="রক্তের গ্রুপ"
              value={student.bloodGroup ?? "উল্লেখ নেই"}
            />
            <DetailLine
              label="আবাসন"
              value={
                student.residentialType === "residential"
                  ? student.residentialLevel
                    ? residentialLevelLabels[student.residentialLevel]
                    : "আবাসিক"
                  : "অনাবাসিক"
              }
            />
            <DetailLine
              label="বয়সের শ্রেণি"
              value={
                student.ageGroup ? ageGroupLabels[student.ageGroup] : "উল্লেখ নেই"
              }
            />
            <DetailLine
              label="ভর্তির তারিখ"
              value={dateFormat(student.admissionDate)}
            />
            <DetailLine
              label="ইমদাদ"
              value={
                student.receivesImdad
                  ? student.imdadAmount == null
                    ? "গ্রহণ করছে"
                    : `গ্রহণ করছে · ${moneyFormat.format(student.imdadAmount)}`
                  : "গ্রহণ করছে না"
              }
            />
            <DetailLine
              label="রিভার্টেড মুসলিম"
              value={student.isRevertedMuslim ? "হ্যাঁ" : "না"}
            />
            {!student.isActive && student.inactiveReason && (
              <DetailLine label="নিষ্ক্রিয় হওয়ার কারণ" value={student.inactiveReason} />
            )}
          </CardContent>
        </Card>
        <Card className="rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
          <CardHeader className="px-4 pb-0 pt-3">
            <CardTitle className="flex items-center gap-2 text-sm">
              <Phone className="size-4 text-primary" /> অভিভাবক ও যোগাযোগ
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-3 pt-2">
            <DetailLine label="অভিভাবক" value={student.guardianName} />
            <DetailLine label="সম্পর্ক" value={student.guardianRelation} />
            <DetailLine
              label="মোবাইল"
              value={student.guardianPhone}
              icon={<Phone className="size-3" />}
            />
            <DetailLine
              label="ঠিকানা"
              value={student.address}
              icon={<MapPin className="size-3" />}
            />
          </CardContent>
        </Card>
        <Card className="rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
          <CardHeader className="px-4 pb-0 pt-3">
            <CardTitle className="flex items-center gap-2 text-sm">
              <House className="size-4 text-primary" /> আবাসিক অবস্থা
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-3 pt-2">
            {hostel.allocation && hostel.room ? (
              <>
                <DetailLine label="কক্ষ নম্বর" value={hostel.room.roomNumber} />
                <DetailLine label="তলা" value={hostel.room.floor} />
                <DetailLine label="বেড" value={hostel.allocation.bedNumber} />
                <DetailLine
                  label="বরাদ্দের তারিখ"
                  value={dateFormat(hostel.allocation.allocatedDate)}
                />
                <DetailLine
                  label="বর্তমান ধারণক্ষমতা"
                  value={`${numberFormat.format(hostel.room.currentOccupancy)} / ${numberFormat.format(hostel.room.capacity)}`}
                />
              </>
            ) : (
              <div className="grid min-h-28 place-items-center text-center text-xs text-muted-foreground">
                সক্রিয় হোস্টেল বরাদ্দ নেই
              </div>
            )}
          </CardContent>
        </Card>
      </section>

      <Card className="rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
        <CardContent className="p-3 sm:p-4">
          <Tabs defaultValue="attendance">
            <TabsList className="grid h-auto w-full grid-cols-3 rounded-md bg-emerald-50 p-1">
              <TabsTrigger
                value="attendance"
                className="h-9 text-[10px] sm:text-xs"
              >
                <CheckCircle2 /> হাজিরা
              </TabsTrigger>
              <TabsTrigger value="fees" className="h-9 text-[10px] sm:text-xs">
                <CreditCard /> ফি ও বিলিং
              </TabsTrigger>
              <TabsTrigger
                value="hostel"
                className="h-9 text-[10px] sm:text-xs"
              >
                <House /> আবাসন
              </TabsTrigger>
            </TabsList>
            <TabsContent value="attendance" className="pt-4">
              <div className="mb-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                <div className="rounded-md bg-emerald-50 p-3">
                  <p className="text-[9px] text-muted-foreground">উপস্থিত</p>
                  <p className="mt-1 text-base font-bold">
                    {numberFormat.format(attendance.totals.present)} দিন
                  </p>
                </div>
                <div className="rounded-md bg-emerald-50 p-3">
                  <p className="text-[9px] text-muted-foreground">অনুপস্থিত</p>
                  <p className="mt-1 text-base font-bold">
                    {numberFormat.format(attendance.totals.absent)} দিন
                  </p>
                </div>
                <div className="rounded-md bg-amber-50 p-3">
                  <p className="text-[9px] text-muted-foreground">ছুটি</p>
                  <p className="mt-1 text-base font-bold">
                    {numberFormat.format(attendance.totals.leave)} দিন
                  </p>
                </div>
                <div className="rounded-md bg-emerald-50 p-3">
                  <p className="text-[9px] text-muted-foreground">
                    উপস্থিতির হার
                  </p>
                  <p className="mt-1 text-base font-bold text-primary">
                    {numberFormat.format(attendance.totals.percentage)}%
                  </p>
                </div>
              </div>
              <div className="mb-2 flex items-center justify-between text-[10px]">
                <span>মোট হাজিরা</span>
                <span>
                  {numberFormat.format(attendance.totals.percentage)}%
                </span>
              </div>
              <Progress
                value={attendance.totals.percentage}
                className="mb-4 h-2 bg-emerald-100"
              />
              <Table className="min-w-135 text-[10px]">
                <TableHeader>
                  <TableRow className="bg-[#e2f7ec]">
                    <TableHead>তারিখ</TableHead>
                    <TableHead>অবস্থা</TableHead>
                    <TableHead>মন্তব্য</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {attendance.recent.length ? (
                    attendance.recent.map((record) => (
                      <TableRow key={record.id}>
                        <TableCell>{dateFormat(record.date)}</TableCell>
                        <TableCell>
                          <Badge
                            variant="secondary"
                            className={
                              record.status === "present"
                                ? "border-0 bg-emerald-100 text-emerald-900"
                                : record.status === "leave"
                                  ? "border-0 bg-amber-100 text-amber-900"
                                  : "border-0 bg-rose-100 text-rose-900"
                            }
                          >
                            {record.status === "present"
                              ? "উপস্থিত"
                              : record.status === "leave"
                                ? "ছুটি"
                                : "অনুপস্থিত"}
                          </Badge>
                        </TableCell>
                        <TableCell>{record.remarks ?? "—"}</TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell
                        colSpan={3}
                        className="h-20 text-center text-muted-foreground"
                      >
                        হাজিরার রেকর্ড নেই
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TabsContent>
            <TabsContent value="fees" className="pt-4">
              <Table className="min-w-130 text-[10px]">
                <TableHeader>
                  <TableRow className="bg-[#e2f7ec]">
                    <TableHead>ফি ধরন</TableHead>
                    <TableHead>পরিমাণ</TableHead>
                    <TableHead>শেষ তারিখ</TableHead>
                    <TableHead>অবস্থা</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {fees.length ? (
                    fees.map((fee) => (
                      <TableRow key={fee.id}>
                        <TableCell>
                          {fee.feeType ? feeLabels[fee.feeType] : "অন্যান্য ফি"}
                        </TableCell>
                        <TableCell>{moneyFormat.format(fee.amount)}</TableCell>
                        <TableCell>{dateFormat(fee.dueDate)}</TableCell>
                        <TableCell>
                          <Badge
                            variant="secondary"
                            className={
                              fee.status === "paid"
                                ? "border-0 bg-emerald-100 text-emerald-900"
                                : "border-0 bg-amber-100 text-amber-900"
                            }
                          >
                            {fee.status === "paid"
                              ? "পরিশোধিত"
                              : fee.status === "partial"
                                ? "আংশিক"
                                : fee.status === "overdue"
                                  ? "বকেয়া"
                                  : "অপেক্ষমাণ"}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell
                        colSpan={4}
                        className="h-20 text-center text-muted-foreground"
                      >
                        ফি রেকর্ড নেই
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TabsContent>
            <TabsContent value="hostel" className="pt-4">
              {hostel.allocation && hostel.room ? (
                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="rounded-md bg-emerald-50 p-3">
                    <p className="text-[10px] text-muted-foreground">কক্ষ</p>
                    <p className="mt-1 font-semibold">
                      {hostel.room.roomNumber}
                    </p>
                  </div>
                  <div className="rounded-md bg-emerald-50 p-3">
                    <p className="text-[10px] text-muted-foreground">
                      বেড নম্বর
                    </p>
                    <p className="mt-1 font-semibold">
                      {hostel.allocation.bedNumber}
                    </p>
                  </div>
                  <div className="rounded-md bg-emerald-50 p-3">
                    <p className="text-[10px] text-muted-foreground">বরাদ্দ</p>
                    <p className="mt-1 font-semibold">
                      {dateFormat(hostel.allocation.allocatedDate)}
                    </p>
                  </div>
                </div>
              ) : (
                <p className="py-10 text-center text-xs text-muted-foreground">
                  সক্রিয় হোস্টেল বরাদ্দ নেই
                </p>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
