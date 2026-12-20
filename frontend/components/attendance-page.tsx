"use client";

import { useMemo, useState } from "react";
import {
  CalendarDays,
  Check,
  CheckCheck,
  ClipboardCheck,
  GraduationCap,
  Search,
  UserCheck,
  UsersRound,
} from "lucide-react";
import {
  studentAttendanceHooks,
  teacherAttendanceHooks,
  useAllClasses,
  useAllStudents,
  useAllTeachers,
  useStudentAttendanceForDate,
  useTeacherAttendanceForDate,
} from "@/hooks/api-hooks";
import { getApiErrorMessage } from "@/server/api-client";
import {
  AcademicYearFilter,
  useAcademicYearFilter,
} from "@/components/academic-year-filter";
import type {
  StudentAttendanceListItem,
  TeacherAttendanceListItem,
} from "@/validators/attendance";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  AcademicMetric,
  AcademicNotice,
  AcademicPagination,
  bnNumber,
  formatClassLabel,
  localDate,
} from "@/components/academic-ui";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type AttendanceType = "students" | "teachers";
type AttendanceStatus = "present" | "absent" | "leave";
type Student = {
  id: string;
  studentId: string;
  name: string;
  nameBn: string;
  classId: string | null;
  rollNumber: string | null;
  isActive: boolean;
};
type Teacher = {
  id: string;
  teacherId: string;
  name: string;
  nameBn: string;
  designation: string;
  isActive: boolean;
};
type ClassRecord = {
  id: string;
  name: string;
  section?: string | null;
  shift: "morning" | "day" | "evening" | "night";
  academicYear: string;
};
type AttendanceRecord = {
  id: string;
  status: AttendanceStatus;
  studentId?: string;
  teacherId?: string;
};
type RowPerson = {
  id: string;
  identifier: string;
  name: string;
  secondary: string;
  classId?: string;
  rollNumber?: string;
};

const statusLabels: Record<AttendanceStatus, string> = {
  present: "উপস্থিত",
  absent: "অনুপস্থিত",
  leave: "ছুটি",
};
const statusClasses: Record<AttendanceStatus, string> = {
  present: "border-emerald-700 bg-emerald-800 text-white",
  absent: "border-rose-700 bg-rose-700 text-white",
  leave: "border-amber-500 bg-amber-400 text-amber-950",
};
const emptyStatuses: Record<string, AttendanceStatus | ""> = {};
const emptyRecords: AttendanceRecord[] = [];
const emptyStudents: Student[] = [];
const emptyTeachers: Teacher[] = [];
const emptyClasses: ClassRecord[] = [];
const recordDateKey = (type: AttendanceType, date: string, classId: string) =>
  `${type}:${date}:${classId}`;

export function AttendancePage() {
  const [type, setType] = useState<AttendanceType>("students");
  const [date, setDate] = useState(() => localDate());
  const [classId, setClassId] = useState("all");
  const academicYear = useAcademicYearFilter();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [statuses, setStatuses] = useState<
    Record<string, AttendanceStatus | "">
  >(emptyStatuses);
  const [saveMessage, setSaveMessage] = useState("");
  const [saveError, setSaveError] = useState("");
  const pageSize = 20;

  const studentList = useAllStudents({
    academicYear: academicYear.year === "all" ? undefined : academicYear.year,
  });
  const classStudentList = useAllStudents(
    {
      classId: classId === "all" ? undefined : classId,
      academicYear: academicYear.year === "all" ? undefined : academicYear.year,
    },
    classId !== "all",
  );
  const teacherList = useAllTeachers();
  const classList = useAllClasses();
  const studentAttendance = useStudentAttendanceForDate({
    date,
    classId: classId === "all" ? undefined : classId,
  });
  const teacherAttendance = useTeacherAttendanceForDate({ date });
  const saveStudentAttendance = studentAttendanceHooks.useCreate();
  const updateStudentAttendance = studentAttendanceHooks.useUpdate();
  const saveTeacherAttendance = teacherAttendanceHooks.useCreate();
  const updateTeacherAttendance = teacherAttendanceHooks.useUpdate();

  const students = (
    classId === "all"
      ? studentList.data?.data
      : classStudentList.data?.data
  ) as Student[] | undefined ?? emptyStudents;
  const teachers = (teacherList.data?.data ?? emptyTeachers) as Teacher[];
  const classes = ((classList.data?.data ?? emptyClasses) as ClassRecord[]).filter(
    (item) =>
      academicYear.year === "all" ||
      item.academicYear === academicYear.year,
  );
  const studentRecords = (studentAttendance.data?.data ?? emptyRecords) as StudentAttendanceListItem[];
  const teacherRecords = (teacherAttendance.data?.data ?? emptyRecords) as TeacherAttendanceListItem[];
  const currentRecords: AttendanceRecord[] =
    type === "students" ? studentRecords : teacherRecords;
  const attendanceQuery = type === "students" ? studentAttendance : teacherAttendance;
  const currentKey = recordDateKey(type, date, classId);
  const statusKey = (personId: string) => `${currentKey}:${personId}`;
  const attendanceByPerson = useMemo(() => {
    const records = new Map<string, AttendanceRecord>();
    for (const record of currentRecords) {
      const personId = type === "students"
        ? (record as StudentAttendanceListItem).studentId
        : (record as TeacherAttendanceListItem).teacherId;
      records.set(personId, record);
    }
    return records;
  }, [currentRecords, type]);
  const classMap = useMemo(
    () => new Map(classes.map((item) => [item.id, item])),
    [classes],
  );

  const people: RowPerson[] = useMemo(() => {
    if (type === "students") {
      return students
        .filter((student) => student.isActive)
        .filter((student) => classId === "all" || student.classId === classId)
        .map((student) => ({
          id: student.id,
          identifier: student.studentId,
          name: student.nameBn || student.name,
          secondary: student.name,
          classId: student.classId ?? undefined,
          rollNumber: student.rollNumber ?? "—",
        }))
        .sort((a, b) => {
          const classOrder = (classMap.get(a.classId ?? "")?.name ?? "").localeCompare(
            classMap.get(b.classId ?? "")?.name ?? "",
            "bn",
          );
          return classOrder || (Number(a.rollNumber) || 0) - (Number(b.rollNumber) || 0);
        });
    }
    return teachers
      .filter((teacher) => teacher.isActive)
      .map((teacher) => ({
        id: teacher.id,
        identifier: teacher.teacherId,
        name: teacher.nameBn || teacher.name,
        secondary: teacher.designation,
      }))
      .sort((a, b) => a.name.localeCompare(b.name, "bn"));
  }, [classId, classMap, students, teachers, type]);

  const normalizedSearch = search.trim().toLocaleLowerCase();
  const filteredPeople = people.filter((person) =>
    !normalizedSearch ||
    `${person.name} ${person.secondary} ${person.identifier} ${person.rollNumber ?? ""}`
      .toLocaleLowerCase()
      .includes(normalizedSearch),
  );
  const pageCount = Math.ceil(filteredPeople.length / pageSize);
  const pagePeople = filteredPeople.slice((page - 1) * pageSize, page * pageSize);
  const totalPresent = filteredPeople.filter(
    (person) => (statuses[statusKey(person.id)] ?? attendanceByPerson.get(person.id)?.status) === "present",
  ).length;
  const totalAbsent = filteredPeople.filter(
    (person) => (statuses[statusKey(person.id)] ?? attendanceByPerson.get(person.id)?.status) === "absent",
  ).length;
  const totalLeave = filteredPeople.filter(
    (person) => (statuses[statusKey(person.id)] ?? attendanceByPerson.get(person.id)?.status) === "leave",
  ).length;
  const dataError =
    type === "students"
      ? (classId === "all" ? studentList.error : classStudentList.error) ??
        classList.error ??
        studentAttendance.error
      : teacherList.error ?? teacherAttendance.error;
  const isLoading =
    type === "students"
      ? (classId === "all"
          ? studentList.isPending
          : classStudentList.isPending) ||
        classList.isPending ||
        studentAttendance.isPending
      : teacherList.isPending || teacherAttendance.isPending;
  const isSaving =
    saveStudentAttendance.isPending ||
    updateStudentAttendance.isPending ||
    saveTeacherAttendance.isPending ||
    updateTeacherAttendance.isPending;

  const updateStatus = (personId: string, value: AttendanceStatus | "") => {
    setStatuses((current) => ({
      ...current,
      [statusKey(personId)]: value,
    }));
    setSaveMessage("");
    setSaveError("");
  };

  const markPage = (status: AttendanceStatus) => {
    setStatuses((current) => ({
      ...current,
      ...Object.fromEntries(
        pagePeople.map((person) => [statusKey(person.id), status]),
      ),
    }));
    setSaveMessage("");
    setSaveError("");
  };

  const saveAttendance = async () => {
    if (!attendanceQuery.isSuccess) {
      setSaveError("তারিখ বা শ্রেণির উপস্থিতি এখনো লোড হচ্ছে।");
      return;
    }
    const changes = pagePeople.flatMap((person) => {
      const status = statuses[statusKey(person.id)] ?? "";
      if (!status) return [];
      const existing = attendanceByPerson.get(person.id);
      if (existing?.status === status) return [];
      return [{ person, status, existing }];
    });
    if (changes.length === 0) {
      setSaveError("সংরক্ষণের জন্য কোনো পরিবর্তন নেই। আগে উপস্থিতির অবস্থা নির্বাচন করুন।");
      return;
    }

    setSaveError("");
    setSaveMessage("");
    const results = await Promise.allSettled(
      changes.map(({ person, status, existing }) => {
        if (type === "students") {
          if (existing) {
            return updateStudentAttendance.mutateAsync({
              id: existing.id,
              data: { status },
            });
          }
          return saveStudentAttendance.mutateAsync({
            studentId: person.id,
            date,
            status,
          });
        }
        if (existing) {
          return updateTeacherAttendance.mutateAsync({
            id: existing.id,
            data: { status },
          });
        }
        return saveTeacherAttendance.mutateAsync({
          teacherId: person.id,
          date,
          status,
        });
      }),
    );
    const failed = results.filter((result) => result.status === "rejected");
    const saved = results.length - failed.length;
    if (failed.length > 0) {
      const firstError = failed[0];
      setSaveError(
        `${bnNumber.format(saved)}টি সংরক্ষিত, ${bnNumber.format(failed.length)}টি ব্যর্থ। ${firstError.status === "rejected" ? getApiErrorMessage(firstError.reason) : ""}`,
      );
    } else {
      setSaveMessage(`${bnNumber.format(saved)} জনের উপস্থিতি সফলভাবে সংরক্ষিত হয়েছে।`);
    }
  };

  return (
    <>
      <section className="mb-3 grid grid-cols-2 gap-2 xl:grid-cols-4">
        <AcademicMetric
          title={type === "students" ? "মোট শিক্ষার্থী" : "মোট শিক্ষক"}
          value={bnNumber.format(filteredPeople.length)}
          detail="বর্তমান ফিল্টারে সক্রিয় সদস্য"
          icon={type === "students" ? GraduationCap : UsersRound}
        />
        <AcademicMetric
          title="উপস্থিত"
          value={bnNumber.format(totalPresent)}
          detail={`${bnNumber.format(filteredPeople.length ? totalPresent / filteredPeople.length * 100 : 0)}% উপস্থিতি`}
          icon={UserCheck}
        />
        <AcademicMetric
          title="অনুপস্থিত"
          value={bnNumber.format(totalAbsent)}
          detail="অনুপস্থিত হিসেবে চিহ্নিত"
          icon={ClipboardCheck}
          tone="amber"
        />
        <AcademicMetric
          title="ছুটি"
          value={bnNumber.format(totalLeave)}
          detail="ছুটি হিসেবে চিহ্নিত"
          icon={CalendarDays}
          tone="blue"
        />
      </section>

      <Card className="mb-3 rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
        <CardContent className="space-y-3 p-3 sm:p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Tabs
              value={type}
              onValueChange={(value) => {
                if (value !== "students" && value !== "teachers") return;
                setType(value);
                setPage(1);
                setSaveMessage("");
                setSaveError("");
              }}
            >
              <TabsList className="w-full sm:w-auto">
                <TabsTrigger value="students" className="gap-1.5 px-3 text-xs">
                  <GraduationCap /> ছাত্র হাজিরা
                </TabsTrigger>
                <TabsTrigger value="teachers" className="gap-1.5 px-3 text-xs">
                  <UsersRound /> শিক্ষক হাজিরা
                </TabsTrigger>
              </TabsList>
            </Tabs>
            <Button
              variant="outline"
              size="sm"
              disabled={!pagePeople.length || isLoading || isSaving}
              onClick={() => markPage("present")}
            >
              <CheckCheck /> এই পৃষ্ঠার সবাই উপস্থিত
            </Button>
          </div>
          <div className="grid gap-2 sm:grid-cols-[190px_190px_minmax(180px,1fr)_220px]">
            <label className="space-y-1 text-[10px] text-muted-foreground">
              উপস্থিতির তারিখ
              <Input
                type="date"
                value={date}
                max={localDate()}
                onChange={(event) => {
                  if (!event.target.value) return;
                  setDate(event.target.value);
                  setPage(1);
                  setSaveMessage("");
                  setSaveError("");
                }}
                className="h-9 bg-white text-xs"
              />
            </label>
            <label className="space-y-1 text-[10px] text-muted-foreground">
              শিক্ষাবর্ষ
              <AcademicYearFilter
                value={academicYear.year}
                years={academicYear.years}
                onChange={(value) => {
                  academicYear.setYear(value);
                  setClassId("all");
                  setPage(1);
                  setStatuses({});
                  setSaveMessage("");
                  setSaveError("");
                }}
                className="h-9 w-full bg-white text-xs text-foreground"
              />
            </label>
            {type === "students" ? (
              <div className="space-y-1 text-[10px] text-muted-foreground">
                শ্রেণি
                <Select
                  value={classId}
                  itemToStringLabel={(value) => {
                    if (value === "all") return "সকল শ্রেণি";
                    const selectedClass = classes.find(
                      (item) => item.id === value,
                    );
                    return formatClassLabel(selectedClass);
                  }}
                  onValueChange={(value) => {
                    setClassId(value ?? "all");
                    setPage(1);
                    setSaveMessage("");
                    setSaveError("");
                  }}
                >
                  <SelectTrigger className="h-9 w-full rounded-md bg-white text-xs text-foreground">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">সকল শ্রেণি</SelectItem>
                  {classes.map((item) => (
                    <SelectItem key={item.id} value={item.id}>
                      {formatClassLabel(item)}
                    </SelectItem>
                  ))}
                  </SelectContent>
                </Select>
              </div>
            ) : (
              <div className="hidden sm:block" />
            )}
            <label className="space-y-1 text-[10px] text-muted-foreground">
              নাম, আইডি বা রোল
              <span className="relative block">
                <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={search}
                  onChange={(event) => {
                    setSearch(event.target.value);
                    setPage(1);
                  }}
                  placeholder="সদস্য খুঁজুন"
                  className="h-9 bg-white pl-9 text-xs"
                />
              </span>
            </label>
          </div>
          <div className="rounded-md bg-emerald-50 px-3 py-2 text-[10px] leading-5 text-emerald-900">
            {type === "students"
              ? "অনুপস্থিত বা ছুটি হলে অবস্থা পরিবর্তন করুন। অপরিবর্তিত রেকর্ড আবার সংরক্ষণ করা হবে না।"
              : "শিক্ষকদের উপস্থিতি পৃথকভাবে নথিভুক্ত হয়; প্রতিটি তারিখে একই শিক্ষকের একটিই রেকর্ড থাকতে পারে।"}
          </div>
        </CardContent>
      </Card>

      {dataError && (
        <div className="mb-3">
          <AcademicNotice error>{getApiErrorMessage(dataError)}</AcademicNotice>
        </div>
      )}
      {saveError && (
        <div className="mb-3">
          <AcademicNotice error>{saveError}</AcademicNotice>
        </div>
      )}
      {saveMessage && (
        <div className="mb-3">
          <AcademicNotice>{saveMessage}</AcademicNotice>
        </div>
      )}

      <Card className="rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
        <CardContent className="space-y-3 p-3 sm:p-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold">
                {type === "students" ? "দৈনিক ছাত্র হাজিরা" : "দৈনিক শিক্ষক হাজিরা"}
              </h2>
              <p className="text-[10px] text-muted-foreground">
                {new Intl.DateTimeFormat("bn-BD", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                }).format(new Date(`${date}T00:00:00`))}
                {" · "}
                {classId === "all" || type === "teachers"
                  ? "সকল সদস্য"
                  : classes.find((item) => item.id === classId)?.name ?? "নির্বাচিত শ্রেণি"}
              </p>
            </div>
            <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
              <span className="size-2 rounded-full bg-emerald-700" /> উপস্থিত
              <span className="ml-1 size-2 rounded-full bg-rose-600" /> অনুপস্থিত
              <span className="ml-1 size-2 rounded-full bg-amber-400" /> ছুটি
            </div>
          </div>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  {type === "students" && <TableHead>রোল</TableHead>}
                  <TableHead>নাম / পরিচিতি</TableHead>
                  {type === "students" && <TableHead>শ্রেণি</TableHead>}
                  {type === "teachers" && <TableHead>পদবি</TableHead>}
                  <TableHead>আইডি</TableHead>
                  <TableHead className="text-right">উপস্থিতির অবস্থা</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell
                      colSpan={type === "students" ? 5 : 4}
                      className="h-24 text-center text-xs text-muted-foreground"
                    >
                      উপস্থিতির তথ্য লোড হচ্ছে…
                    </TableCell>
                  </TableRow>
                ) : pagePeople.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={type === "students" ? 5 : 4}
                      className="h-24 text-center text-xs text-muted-foreground"
                    >
                      কোনো সক্রিয় সদস্য পাওয়া যায়নি।
                    </TableCell>
                  </TableRow>
                ) : (
                  pagePeople.map((person, index) => {
                    const existing = attendanceByPerson.get(person.id);
                    const selected =
                      statuses[statusKey(person.id)] ?? existing?.status ?? "";
                    const rowNumber = (page - 1) * pageSize + index + 1;
                    return (
                      <TableRow key={person.id}>
                        {type === "students" && (
                          <TableCell className="text-xs">
                            {person.rollNumber || bnNumber.format(rowNumber)}
                          </TableCell>
                        )}
                        <TableCell className="min-w-40">
                          <span className="block text-xs font-semibold">
                            {person.name}
                          </span>
                          <span className="text-[10px] text-muted-foreground">
                            {person.secondary}
                          </span>
                        </TableCell>
                        {type === "students" && (
                          <TableCell className="text-xs">
                            {classMap.get(person.classId ?? "")?.name ?? "—"}
                          </TableCell>
                        )}
                        {type === "teachers" && (
                          <TableCell className="text-xs">{person.secondary}</TableCell>
                        )}
                        <TableCell className="font-mono text-[10px]">
                          {person.identifier}
                        </TableCell>
                        <TableCell>
                          <div className="flex justify-end gap-1">
                            {(["present", "absent", "leave"] as const).map(
                              (status) => (
                                <Button
                                  key={status}
                                  type="button"
                                  size="sm"
                                  variant="outline"
                                  aria-pressed={selected === status}
                                  className={`h-8 px-2 text-[10px] ${
                                    selected === status
                                      ? statusClasses[status]
                                      : "bg-white"
                                  }`}
                                  onClick={() => updateStatus(person.id, status)}
                                >
                                  {selected === status && <Check />}
                                  {statusLabels[status]}
                                </Button>
                              ),
                            )}
                          </div>
                          {!selected && !existing && (
                            <span className="mt-1 block text-right text-[9px] text-muted-foreground">
                              এখনো চিহ্নিত নয়
                            </span>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-emerald-900/10 pt-3">
            <p className="text-[10px] text-muted-foreground">
              {bnNumber.format(filteredPeople.length)} জনের মধ্যে{" "}
              {bnNumber.format(pagePeople.length)} জন · এই পৃষ্ঠায়{" "}
              {bnNumber.format(pagePeople.filter((person) => statuses[person.id]).length)} জন চিহ্নিত
            </p>
            <div className="flex flex-wrap justify-end gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={!pagePeople.length || isSaving || isLoading}
                onClick={() => markPage("absent")}
              >
                এই পৃষ্ঠার সবাই অনুপস্থিত
              </Button>
              <Button
                size="sm"
                disabled={!pagePeople.length || isSaving || isLoading || !attendanceQuery.isSuccess}
                onClick={saveAttendance}
              >
                <ClipboardCheck />
                {isSaving ? "সংরক্ষণ হচ্ছে…" : "উপস্থিতি সংরক্ষণ"}
              </Button>
            </div>
          </div>
          <AcademicPagination
            page={page}
            pageCount={pageCount}
            onChange={setPage}
            disabled={isLoading}
          />
        </CardContent>
      </Card>

      <section className="mt-3 grid gap-3 lg:grid-cols-2">
        <Card className="rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
          <CardContent className="p-4">
            <h2 className="flex items-center gap-2 text-sm font-bold">
              <ClipboardCheck className="size-4 text-primary" />
              উপস্থিতি নথিভুক্তির নিয়ম
            </h2>
            <ul className="mt-2 space-y-2 text-xs leading-5 text-muted-foreground">
              <li>• তারিখ এবং শ্রেণি নির্বাচন করে তালিকা দেখুন।</li>
              <li>• প্রতিটি পৃষ্ঠার উপস্থিতির অবস্থা নির্বাচন করে সংরক্ষণ করুন।</li>
              <li>• একই ব্যক্তি ও তারিখের বিদ্যমান রেকর্ড সম্পাদিত হয়; ডুপ্লিকেট তৈরি হয় না।</li>
            </ul>
          </CardContent>
        </Card>
        <Card className="rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
          <CardContent className="p-4">
            <h2 className="flex items-center gap-2 text-sm font-bold">
              <CalendarDays className="size-4 text-primary" />
              সংরক্ষণের অবস্থা
            </h2>
            <p className="mt-2 text-xs leading-5 text-muted-foreground">
              কেবল পরিবর্তিত অবস্থাই API-তে পাঠানো হয়। কিছু রেকর্ড ব্যর্থ হলে কতটি সফল/ব্যর্থ হয়েছে এবং API-এর ত্রুটি এখানে জানানো হবে; তখন তালিকা পুনরায় লোড করে অবশিষ্ট রেকর্ড সংরক্ষণ করুন।
            </p>
          </CardContent>
        </Card>
      </section>
    </>
  );
}
