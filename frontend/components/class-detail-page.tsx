"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  CalendarDays,
  Clock3,
  GraduationCap,
  UsersRound,
} from "lucide-react";
import {
  formatClassLabel,
  localDate,
} from "@/components/academic-ui";
import {
  useAllStudents,
  useClassDetail,
  useEnrollStudent,
} from "@/hooks/api-hooks";
import { getApiErrorMessage } from "@/server/api-client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
const weekdays = {
  saturday: "শনিবার",
  sunday: "রবিবার",
  monday: "সোমবার",
  tuesday: "মঙ্গলবার",
  wednesday: "বুধবার",
  thursday: "বৃহস্পতিবার",
  friday: "শুক্রবার",
} as const;
const dateFormat = (value: string) =>
  new Intl.DateTimeFormat("bn-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(`${value.slice(0, 10)}T00:00:00`));

export function ClassDetailPage({ id }: { id: string }) {
  const [studentId, setStudentId] = useState("");
  const [rollNumber, setRollNumber] = useState("");
  const [admissionDate, setAdmissionDate] = useState(localDate());
  const detail = useClassDetail(id);
  const students = useAllStudents();
  const enrollStudent = useEnrollStudent(id);

  if (detail.isPending) {
    return (
      <p className="py-16 text-center text-sm text-muted-foreground">
        শ্রেণির তথ্য লোড হচ্ছে…
      </p>
    );
  }
  if (detail.isError || !detail.data) {
    return (
      <Card className="rounded-lg border-0 shadow-none ring-1 ring-rose-900/10">
        <CardContent className="p-8 text-center">
          <p className="text-sm font-semibold text-destructive">
            {detail.isError
              ? getApiErrorMessage(detail.error)
              : "শ্রেণি পাওয়া যায়নি"}
          </p>
          <Button
            className="mt-4"
            variant="outline"
            render={<Link href="/classes" />}
          >
            <ArrowLeft /> শ্রেণির তালিকা
          </Button>
        </CardContent>
      </Card>
    );
  }

  const { class: classRecord, students: enrolledStudents } = detail.data;
  const enrolledIds = new Set(
    enrolledStudents.map((enrollment) => enrollment.studentId),
  );
  const availableStudents = (students.data?.data ?? []).filter(
    (student) => !enrolledIds.has(student.id),
  );
  const handleEnroll = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!studentId || !rollNumber.trim() || !admissionDate) return;
    enrollStudent.mutate(
      { studentId, rollNumber: rollNumber.trim(), admissionDate },
      {
        onSuccess: () => {
          setStudentId("");
          setRollNumber("");
        },
      },
    );
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button
          variant="ghost"
          size="sm"
          className="h-8 text-xs"
          render={<Link href="/classes" />}
        >
          <ArrowLeft /> শ্রেণির তালিকা
        </Button>
        <Button
          variant="outline"
          size="sm"
          className="h-8 text-xs"
          render={<Link href={`/classes/${id}/edit`} />}
        >
          শ্রেণি সম্পাদনা
        </Button>
      </div>

      <Card className="rounded-lg border-0 bg-linear-to-r from-[#d8f6e5] to-[#f7fffa] shadow-none ring-1 ring-emerald-900/5">
        <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4">
          <div>
            <p className="text-lg font-bold text-emerald-950">
              {formatClassLabel(classRecord)}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              শিক্ষাবর্ষ {classRecord.academicYear}
            </p>
          </div>
          <Badge className="border-0 bg-emerald-100 text-emerald-900">
            <UsersRound className="mr-1 size-3" />
            {numberFormat.format(enrolledStudents.length)} জন শিক্ষার্থী
          </Badge>
        </CardContent>
      </Card>

      <Card className="rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
        <CardHeader className="px-4 pb-0 pt-3">
          <CardTitle className="text-sm">বিদ্যমান শিক্ষার্থীকে এই শ্রেণিতে যুক্ত করুন</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 p-4">
          <form
            onSubmit={handleEnroll}
            className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(220px,1fr)_minmax(120px,0.5fr)_minmax(160px,0.65fr)_auto]"
          >
            <div className="space-y-1.5">
              <Label htmlFor="enrollmentStudent">শিক্ষার্থী</Label>
              <Select
                value={studentId || "empty"}
                onValueChange={(value) => setStudentId(value === "empty" ? "" : value ?? "")}
              >
                <SelectTrigger
                  id="enrollmentStudent"
                  className="h-9 w-full rounded-md"
                >
                  <SelectValue placeholder="শিক্ষার্থী নির্বাচন করুন" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="empty">শিক্ষার্থী নির্বাচন করুন</SelectItem>
                  {availableStudents.map((student) => (
                    <SelectItem key={student.id} value={student.id}>
                      {student.nameBn} · {student.studentId}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {students.isError && (
                <p className="text-[10px] text-destructive">
                  শিক্ষার্থীর তালিকা লোড করা যায়নি:{" "}
                  {getApiErrorMessage(students.error)}
                </p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="enrollmentRoll">এই শ্রেণির রোল</Label>
              <Input
                id="enrollmentRoll"
                value={rollNumber}
                onChange={(event) => setRollNumber(event.target.value)}
                required
                className="h-9 rounded-md"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="enrollmentDate">ভর্তির তারিখ</Label>
              <Input
                id="enrollmentDate"
                type="date"
                value={admissionDate}
                onChange={(event) => setAdmissionDate(event.target.value)}
                required
                className="h-9 rounded-md"
              />
            </div>
            <div className="flex items-end">
              <Button
                type="submit"
                className="h-9 w-full rounded-md sm:w-auto"
                disabled={
                  enrollStudent.isPending ||
                  students.isPending ||
                  !studentId ||
                  !rollNumber.trim()
                }
              >
                <GraduationCap />
                {enrollStudent.isPending ? "যুক্ত হচ্ছে…" : "শ্রেণিতে যুক্ত করুন"}
              </Button>
            </div>
          </form>
          {enrollStudent.isError && (
            <p role="alert" className="text-xs text-destructive">
              শিক্ষার্থী যুক্ত করা যায়নি:{" "}
              {getApiErrorMessage(enrollStudent.error)}
            </p>
          )}
        </CardContent>
      </Card>

      <Card className="rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
        <CardHeader className="px-4 pb-0 pt-3">
          <CardTitle className="flex items-center gap-2 text-sm">
            <UsersRound className="size-4 text-primary" /> শিক্ষার্থীরা
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4">
          <Table className="min-w-120 text-xs">
            <TableHeader>
              <TableRow className="bg-[#e2f7ec]">
                <TableHead>রোল</TableHead>
                <TableHead>নাম</TableHead>
                <TableHead>শিক্ষার্থী আইডি</TableHead>
                <TableHead>ভর্তির তারিখ</TableHead>
                <TableHead>অবস্থা</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {enrolledStudents.length ? (
                enrolledStudents.map((enrollment) => (
                  <TableRow key={enrollment.id}>
                    <TableCell>{enrollment.rollNumber}</TableCell>
                    <TableCell>
                      <Link
                        className="font-medium text-primary hover:underline"
                        href={`/students/${enrollment.student.id}`}
                      >
                        {enrollment.student.nameBn}
                      </Link>
                    </TableCell>
                    <TableCell>{enrollment.student.studentId}</TableCell>
                    <TableCell>{dateFormat(enrollment.admissionDate)}</TableCell>
                    <TableCell>
                      <Badge
                        className={
                          enrollment.student.isActive
                            ? "border-0 bg-emerald-100 text-emerald-900"
                            : "border-0 bg-amber-100 text-amber-900"
                        }
                      >
                        {enrollment.student.isActive ? "সক্রিয়" : "নিষ্ক্রিয়"}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="h-20 text-center">
                    এই শ্রেণিতে এখনো কোনো শিক্ষার্থী যুক্ত হয়নি
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <section className="grid gap-3 xl:grid-cols-2">
        <Card className="rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
          <CardHeader className="px-4 pb-0 pt-3">
            <CardTitle className="flex items-center gap-2 text-sm">
              <BookOpen className="size-4 text-primary" /> বিষয় ও দায়িত্বপ্রাপ্ত শিক্ষক
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            <Table className="text-xs">
              <TableHeader>
                <TableRow className="bg-[#e2f7ec]">
                  <TableHead>বিষয়</TableHead>
                  <TableHead>শিক্ষক</TableHead>
                  <TableHead>পদবি</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {detail.data.assignments.length ? (
                  detail.data.assignments.map((assignment) => (
                    <TableRow key={assignment.id}>
                      <TableCell>{assignment.subject.name}</TableCell>
                      <TableCell>{assignment.teacher.nameBn}</TableCell>
                      <TableCell>{assignment.teacher.designation}</TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={3} className="h-16 text-center">
                      কোনো বিষয় বা শিক্ষক বরাদ্দ নেই
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card className="rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
          <CardHeader className="px-4 pb-0 pt-3">
            <CardTitle className="flex items-center gap-2 text-sm">
              <Clock3 className="size-4 text-primary" /> ক্লাস রুটিন
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            <Table className="min-w-100 text-xs">
              <TableHeader>
                <TableRow className="bg-[#e2f7ec]">
                  <TableHead>দিন</TableHead>
                  <TableHead>সময়</TableHead>
                  <TableHead>বিষয়</TableHead>
                  <TableHead>শিক্ষক</TableHead>
                  <TableHead>কক্ষ</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {detail.data.timetable.length ? (
                  detail.data.timetable.map((period) => (
                    <TableRow key={period.id}>
                      <TableCell>{weekdays[period.dayOfWeek]}</TableCell>
                      <TableCell>
                        {period.startTime.slice(0, 5)}–{period.endTime.slice(0, 5)}
                      </TableCell>
                      <TableCell>{period.subject.name}</TableCell>
                      <TableCell>{period.teacher.nameBn}</TableCell>
                      <TableCell>{period.room ?? "—"}</TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={5} className="h-16 text-center">
                      রুটিন দেওয়া হয়নি
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </section>

      <Card className="rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
        <CardHeader className="px-4 pb-0 pt-3">
          <CardTitle className="flex items-center gap-2 text-sm">
            <CalendarDays className="size-4 text-primary" /> পরীক্ষা ও ফলাফল
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 p-4">
          {detail.data.exams.length ? (
            detail.data.exams.map(({ exam, results }) => (
              <div key={exam.id} className="space-y-2 rounded-md border p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-semibold">{exam.name}</p>
                  <p className="text-[10px] text-muted-foreground">
                    {dateFormat(exam.examDate)} · {exam.academicYear}
                    {exam.isCancelled ? " · বাতিল" : ""}
                  </p>
                </div>
                <Table className="min-w-100 text-[10px]">
                  <TableHeader>
                    <TableRow className="bg-[#e2f7ec]">
                      <TableHead>শিক্ষার্থী</TableHead>
                      <TableHead>বিষয়</TableHead>
                      <TableHead>নম্বর</TableHead>
                      <TableHead>গ্রেড</TableHead>
                      <TableHead>অবস্থা</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {results.length ? (
                      results.map((result) => (
                        <TableRow key={result.id}>
                          <TableCell>{result.student.nameBn}</TableCell>
                          <TableCell>{result.subject.name}</TableCell>
                          <TableCell>
                            {numberFormat.format(result.marksObtained)} /{" "}
                            {numberFormat.format(result.totalMarks)}
                          </TableCell>
                          <TableCell>{result.grade}</TableCell>
                          <TableCell>{result.status}</TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={5} className="h-14 text-center">
                          ফলাফল প্রকাশ করা হয়নি
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            ))
          ) : (
            <p className="py-5 text-center text-xs text-muted-foreground">
              কোনো পরীক্ষা নেই
            </p>
          )}
          {detail.data.examSchedules.length > 0 && (
            <div>
              <h3 className="mb-2 text-xs font-semibold">পরীক্ষার সময়সূচি</h3>
              <Table className="min-w-100 text-[10px]">
                <TableHeader>
                  <TableRow className="bg-[#e2f7ec]">
                    <TableHead>পরীক্ষা</TableHead>
                    <TableHead>বিষয়</TableHead>
                    <TableHead>তারিখ</TableHead>
                    <TableHead>সময়</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {detail.data.examSchedules.map((schedule) => (
                    <TableRow key={schedule.id}>
                      <TableCell>{schedule.name}</TableCell>
                      <TableCell>{schedule.subject.name}</TableCell>
                      <TableCell>{dateFormat(schedule.examDate)}</TableCell>
                      <TableCell>
                        {schedule.startTime.slice(0, 5)}–
                        {schedule.endTime.slice(0, 5)}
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
