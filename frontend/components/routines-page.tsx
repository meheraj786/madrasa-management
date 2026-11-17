"use client";

import { useMemo, useState, type FormEvent } from "react";
import {
  AlarmClock,
  BookOpen,
  CalendarDays,
  Clock3,
  Download,
  Printer,
  Plus,
  Search,
  UsersRound,
} from "lucide-react";
import {
  timetableHooks,
  useAllClasses,
  useAllSubjects,
  useAllTeachers,
  useAllTimetables,
} from "@/hooks/api-hooks";
import { getApiErrorMessage } from "@/server/api-client";
import { exportCsv, printReport } from "@/lib/report-export";
import {
  timetableCreateSchema,
  type TimetableCreate,
} from "@/validators/routine";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  AcademicMetric,
  AcademicNotice,
  AcademicRecordActions,
  bnNumber,
  minutesFromTime,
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

type ClassRecord = {
  id: string;
  name: string;
  section?: string | null;
  academicYear: string;
};
type Subject = { id: string; name: string; code: string };
type Teacher = { id: string; name: string; nameBn: string; teacherId: string };
type Timetable = TimetableCreate & { id: string };
type DayOfWeek = TimetableCreate["dayOfWeek"];

const days: { key: DayOfWeek; label: string; english: string }[] = [
  { key: "saturday", label: "শনিবার", english: "Saturday" },
  { key: "sunday", label: "রবিবার", english: "Sunday" },
  { key: "monday", label: "সোমবার", english: "Monday" },
  { key: "tuesday", label: "মঙ্গলবার", english: "Tuesday" },
  { key: "wednesday", label: "বুধবার", english: "Wednesday" },
  { key: "thursday", label: "বৃহস্পতিবার", english: "Thursday" },
  { key: "friday", label: "শুক্রবার", english: "Friday" },
];
const emptyRecords: Timetable[] = [];
const emptyClasses: ClassRecord[] = [];
const emptySubjects: Subject[] = [];
const emptyTeachers: Teacher[] = [];
const formatTime = (time: string) => time.slice(0, 5);
const classLabel = (record?: ClassRecord) =>
  record
    ? `${record.name}${record.section ? ` · ${record.section}` : ""} · ${record.academicYear}`
    : "ক্লাস তথ্য নেই";

export function RoutinesPage() {
  const [classFilter, setClassFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Timetable | null>(null);
  const [formError, setFormError] = useState("");

  const routinesQuery = useAllTimetables();
  const classesQuery = useAllClasses();
  const subjectsQuery = useAllSubjects();
  const teachersQuery = useAllTeachers();
  const createRoutine = timetableHooks.useCreate();
  const updateRoutine = timetableHooks.useUpdate();
  const deleteRoutine = timetableHooks.useDelete();

  const routines = (routinesQuery.data?.data ?? emptyRecords) as Timetable[];
  const classes = (classesQuery.data?.data ?? emptyClasses) as ClassRecord[];
  const subjects = (subjectsQuery.data?.data ?? emptySubjects) as Subject[];
  const teachers = (teachersQuery.data?.data ?? emptyTeachers) as Teacher[];
  const classMap = useMemo(() => new Map(classes.map((item) => [item.id, item])), [classes]);
  const subjectMap = useMemo(() => new Map(subjects.map((item) => [item.id, item])), [subjects]);
  const teacherMap = useMemo(() => new Map(teachers.map((item) => [item.id, item])), [teachers]);
  const query = search.trim().toLocaleLowerCase();
  const filtered = routines
    .filter((record) => classFilter === "all" || record.classId === classFilter)
    .filter((record) => {
      if (!query) return true;
      const teacher = teacherMap.get(record.teacherId);
      const subject = subjectMap.get(record.subjectId);
      const classRecord = classMap.get(record.classId);
      return `${teacher?.name ?? ""} ${teacher?.nameBn ?? ""} ${teacher?.teacherId ?? ""} ${subject?.name ?? ""} ${subject?.code ?? ""} ${classLabel(classRecord)} ${record.room ?? ""}`
        .toLocaleLowerCase()
        .includes(query);
    });
  const dayCounts = new Map(
    days.map((day) => [day.key, filtered.filter((record) => record.dayOfWeek === day.key).length]),
  );
  const teachersCount = new Set(filtered.map((record) => record.teacherId)).size;
  const classesCount = new Set(filtered.map((record) => record.classId)).size;
  const dataError =
    routinesQuery.error ?? classesQuery.error ?? subjectsQuery.error ?? teachersQuery.error;
  const isLoading =
    routinesQuery.isPending || classesQuery.isPending || subjectsQuery.isPending || teachersQuery.isPending;
  const mutationError =
    createRoutine.error ?? updateRoutine.error ?? deleteRoutine.error;
  const reportRows = filtered
    .slice()
    .sort((a, b) => {
      const dayOrder = days.findIndex((day) => day.key === a.dayOfWeek) -
        days.findIndex((day) => day.key === b.dayOfWeek);
      return dayOrder || minutesFromTime(a.startTime) - minutesFromTime(b.startTime);
    })
    .map((record) => [
      days.find((day) => day.key === record.dayOfWeek)?.label ?? record.dayOfWeek,
      `${formatTime(record.startTime)}–${formatTime(record.endTime)}`,
      classLabel(classMap.get(record.classId)),
      subjectMap.get(record.subjectId)?.name ?? "বিষয় তথ্য নেই",
      teacherMap.get(record.teacherId)?.nameBn ?? teacherMap.get(record.teacherId)?.name ?? "শিক্ষক তথ্য নেই",
      record.room ?? "—",
    ]);

  const openForm = (record?: Timetable) => {
    setEditing(record ?? null);
    setFormError("");
    setOpen(true);
  };
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const startTime = String(data.get("startTime") ?? "");
    const endTime = String(data.get("endTime") ?? "");
    const parsed = timetableCreateSchema.safeParse({
      classId: data.get("classId"),
      subjectId: data.get("subjectId"),
      teacherId: data.get("teacherId"),
      dayOfWeek: data.get("dayOfWeek"),
      startTime,
      endTime,
      room: String(data.get("room") ?? "").trim() || null,
    });
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? "রুটিনের তথ্য যাচাই করুন।");
      return;
    }
    if (
      !Number.isFinite(minutesFromTime(startTime)) ||
      !Number.isFinite(minutesFromTime(endTime)) ||
      minutesFromTime(startTime) < 0 ||
      minutesFromTime(endTime) > 24 * 60 - 1 ||
      minutesFromTime(endTime) <= minutesFromTime(startTime)
    ) {
      setFormError("শেষ সময় শুরুর সময়ের পরে এবং বৈধ হতে হবে।");
      return;
    }
    const conflict = routines.find((record) => {
      if (record.id === editing?.id || record.dayOfWeek !== parsed.data.dayOfWeek) {
        return false;
      }
      const overlaps =
        minutesFromTime(parsed.data.startTime) < minutesFromTime(record.endTime) &&
        minutesFromTime(parsed.data.endTime) > minutesFromTime(record.startTime);
      return overlaps &&
        (record.classId === parsed.data.classId ||
          record.teacherId === parsed.data.teacherId);
    });
    if (conflict) {
      const conflictsClass = conflict.classId === parsed.data.classId;
      setFormError(
        conflictsClass
          ? `এই ক্লাসের ${formatTime(conflict.startTime)}–${formatTime(conflict.endTime)} সময়ে আরেকটি পাঠ আছে।`
          : `এই শিক্ষক ${formatTime(conflict.startTime)}–${formatTime(conflict.endTime)} সময়ে অন্য ক্লাসে নির্ধারিত।`,
      );
      return;
    }
    const onSuccess = () => setOpen(false);
    if (editing) updateRoutine.mutate({ id: editing.id, data: parsed.data }, { onSuccess });
    else createRoutine.mutate(parsed.data, { onSuccess });
  };

  return (
    <>
      <section className="mb-3 grid grid-cols-2 gap-2 xl:grid-cols-4">
        <AcademicMetric title="সাপ্তাহিক পাঠ" value={bnNumber.format(filtered.length)} detail="বর্তমান ফিল্টারে বরাদ্দ" icon={BookOpen} />
        <AcademicMetric title="শ্রেণি" value={bnNumber.format(classesCount)} detail="রুটিনে যুক্ত শ্রেণি" icon={CalendarDays} />
        <AcademicMetric title="শিক্ষক" value={bnNumber.format(teachersCount)} detail="রুটিনে যুক্ত শিক্ষক" icon={UsersRound} tone="blue" />
        <AcademicMetric title="সক্রিয় দিন" value={bnNumber.format([...dayCounts.values()].filter(Boolean).length)} detail="সপ্তাহের পাঠ-দিন" icon={AlarmClock} tone="amber" />
      </section>

      <Card className="mb-3 rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
        <CardContent className="grid gap-2 p-3 sm:grid-cols-[minmax(220px,1fr)_230px_auto] sm:p-4">
          <label className="relative">
            <span className="sr-only">রুটিন খুঁজুন</span>
            <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="শিক্ষক, বিষয়, ক্লাস বা কক্ষ খুঁজুন"
              className="h-9 bg-white pl-9 text-xs"
            />
          </label>
          <Select
            value={classFilter}
            itemToStringLabel={(value) => {
              if (value === "all") return "সকল শ্রেণির রুটিন";
              return classLabel(classes.find((record) => record.id === value));
            }}
            onValueChange={(value) => setClassFilter(value ?? "all")}
          >
            <SelectTrigger aria-label="রুটিনের ক্লাস নির্বাচন" className="h-9 bg-white text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">সকল শ্রেণির রুটিন</SelectItem>
              {classes.map((record) => (
                <SelectItem key={record.id} value={record.id}>{classLabel(record)}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <div className="flex flex-wrap gap-2">
            <Button className="h-9 text-xs" onClick={() => openForm()}>
              <Plus /> নতুন সময়সূচি
            </Button>
            <Button variant="outline" className="h-9 text-xs" onClick={() => exportCsv("routine.csv", ["বার", "সময়", "ক্লাস", "বিষয়", "শিক্ষক", "কক্ষ"], reportRows)}>
              <Download /> Export CSV
            </Button>
            <Button variant="outline" className="h-9 text-xs" onClick={() => printReport(classFilter === "all" ? "সাপ্তাহিক ক্লাস রুটিন" : `${classLabel(classMap.get(classFilter))} · সাপ্তাহিক রুটিন`, ["বার", "সময়", "ক্লাস", "বিষয়", "শিক্ষক", "কক্ষ"], reportRows)}>
              <Printer /> প্রিন্ট
            </Button>
          </div>
        </CardContent>
      </Card>

      {dataError && <div className="mb-3"><AcademicNotice error>{getApiErrorMessage(dataError)}</AcademicNotice></div>}
      {mutationError && <div className="mb-3"><AcademicNotice error>{getApiErrorMessage(mutationError)}</AcademicNotice></div>}

      <Card className="rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
        <CardContent className="space-y-3 p-3 sm:p-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold">
                {classFilter === "all" ? "সাপ্তাহিক ক্লাস রুটিন" : `${classLabel(classMap.get(classFilter))} · সাপ্তাহিক রুটিন`}
              </h2>
              <p className="text-[10px] text-muted-foreground">
                প্রতিটি দিনের পাঠ, শিক্ষক ও সময়
              </p>
            </div>
            <span className="inline-flex items-center gap-1 text-[10px] text-muted-foreground">
              <Clock3 className="size-3" /> সময় অনুযায়ী সাজানো
            </span>
          </div>
          {isLoading ? (
            <div className="py-12 text-center text-xs text-muted-foreground">রুটিন লোড হচ্ছে…</div>
          ) : filtered.length === 0 ? (
            <div className="py-12 text-center text-xs text-muted-foreground">এই ফিল্টারে কোনো সময়সূচি নেই। নতুন সময়সূচি যোগ করুন।</div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>বার</TableHead>
                    <TableHead>সময়</TableHead>
                    <TableHead>ক্লাস</TableHead>
                    <TableHead>বিষয়</TableHead>
                    <TableHead>শিক্ষক</TableHead>
                    <TableHead>কক্ষ</TableHead>
                    <TableHead className="text-right">কার্যক্রম</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {days.map((day) => {
                    const records = filtered
                      .filter((record) => record.dayOfWeek === day.key)
                      .sort((a, b) => minutesFromTime(a.startTime) - minutesFromTime(b.startTime));
                    if (records.length === 0) return null;
                    return records.map((record, index) => (
                      <TableRow key={record.id}>
                        {index === 0 && (
                          <TableCell rowSpan={records.length} className="align-top">
                            <span className="block text-xs font-semibold">{day.label}</span>
                            <span className="text-[9px] text-muted-foreground">{day.english}</span>
                            <span className="mt-1 block text-[9px] text-emerald-800">{bnNumber.format(records.length)}টি পাঠ</span>
                          </TableCell>
                        )}
                        <TableCell className="whitespace-nowrap text-xs">
                          {formatTime(record.startTime)}–{formatTime(record.endTime)}
                        </TableCell>
                        <TableCell className="text-xs">{classLabel(classMap.get(record.classId))}</TableCell>
                        <TableCell className="text-xs font-semibold">
                          {subjectMap.get(record.subjectId)?.name ?? "বিষয় তথ্য নেই"}
                          <span className="block text-[9px] font-normal text-muted-foreground">
                            {subjectMap.get(record.subjectId)?.code ?? ""}
                          </span>
                        </TableCell>
                        <TableCell className="text-xs">
                          {teacherMap.get(record.teacherId)?.nameBn ??
                            teacherMap.get(record.teacherId)?.name ??
                            "শিক্ষক তথ্য নেই"}
                        </TableCell>
                        <TableCell className="text-xs">{record.room || "—"}</TableCell>
                        <TableCell>
                          <AcademicRecordActions
                            label="সময়সূচি"
                            onEdit={() => openForm(record)}
                            onDelete={() => deleteRoutine.mutate(record.id)}
                            deleting={deleteRoutine.isPending}
                          />
                        </TableCell>
                      </TableRow>
                    ));
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <section className="mt-3 grid gap-3 lg:grid-cols-2">
        <Card className="rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
          <CardContent className="p-4">
            <h2 className="flex items-center gap-2 text-sm font-bold">
              <AlarmClock className="size-4 text-primary" /> দিনভিত্তিক পাঠ
            </h2>
            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {days.map((day) => (
                <div key={day.key} className="rounded-md bg-emerald-50 p-2">
                  <p className="text-[10px] text-muted-foreground">{day.label}</p>
                  <p className="text-sm font-bold">{bnNumber.format(dayCounts.get(day.key) ?? 0)}টি</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
        <Card className="rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
          <CardContent className="p-4">
            <h2 className="flex items-center gap-2 text-sm font-bold">
              <BookOpen className="size-4 text-primary" /> সময়সূচি যাচাই
            </h2>
            <p className="mt-2 text-xs leading-5 text-muted-foreground">
              একই দিনে একই ক্লাস বা শিক্ষকের সময় পরস্পর মিলে গেলে সংরক্ষণ বন্ধ হবে। ক্লাস বদলালে সংশ্লিষ্ট শ্রেণির তালিকা দিয়ে রুটিন যাচাই করুন।
            </p>
          </CardContent>
        </Card>
      </section>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent className="overflow-y-auto sm:max-w-lg">
          <SheetHeader>
            <SheetTitle>{editing ? "সময়সূচি সম্পাদনা" : "নতুন সময়সূচি যোগ"}</SheetTitle>
            <SheetDescription>দিন, সময়, ক্লাস, বিষয় ও শিক্ষক নির্ধারণ করুন।</SheetDescription>
          </SheetHeader>
          <form
            key={editing?.id ?? "new"}
            onSubmit={submit}
            className="space-y-3 px-4 pb-5"
          >
            <label className="block space-y-1 text-xs">
              ক্লাস
              <select name="classId" required defaultValue={editing?.classId ?? ""} className="h-9 w-full rounded-md border border-input bg-white px-2 text-xs">
                <option value="" disabled>ক্লাস নির্বাচন করুন</option>
                {classes.map((record) => <option key={record.id} value={record.id}>{classLabel(record)}</option>)}
              </select>
            </label>
            <label className="block space-y-1 text-xs">
              বিষয়
              <select name="subjectId" required defaultValue={editing?.subjectId ?? ""} className="h-9 w-full rounded-md border border-input bg-white px-2 text-xs">
                <option value="" disabled>বিষয় নির্বাচন করুন</option>
                {subjects.map((record) => <option key={record.id} value={record.id}>{record.name} · {record.code}</option>)}
              </select>
            </label>
            <label className="block space-y-1 text-xs">
              শিক্ষক
              <select name="teacherId" required defaultValue={editing?.teacherId ?? ""} className="h-9 w-full rounded-md border border-input bg-white px-2 text-xs">
                <option value="" disabled>শিক্ষক নির্বাচন করুন</option>
                {teachers.map((record) => <option key={record.id} value={record.id}>{record.nameBn || record.name} · {record.teacherId}</option>)}
              </select>
            </label>
            <label className="block space-y-1 text-xs">
              বার
              <select name="dayOfWeek" required defaultValue={editing?.dayOfWeek ?? "saturday"} className="h-9 w-full rounded-md border border-input bg-white px-2 text-xs">
                {days.map((day) => <option key={day.key} value={day.key}>{day.label}</option>)}
              </select>
            </label>
            <div className="grid grid-cols-2 gap-2">
              <label className="block space-y-1 text-xs">শুরুর সময়<Input name="startTime" type="time" required defaultValue={editing ? formatTime(editing.startTime) : "08:00"} className="bg-white" /></label>
              <label className="block space-y-1 text-xs">শেষের সময়<Input name="endTime" type="time" required defaultValue={editing ? formatTime(editing.endTime) : "08:45"} className="bg-white" /></label>
            </div>
            <label className="block space-y-1 text-xs">কক্ষ / রুম (ঐচ্ছিক)<Input name="room" defaultValue={editing?.room ?? ""} className="bg-white" /></label>
            {formError && <AcademicNotice error>{formError}</AcademicNotice>}
            {mutationError && <AcademicNotice error>{getApiErrorMessage(mutationError)}</AcademicNotice>}
            {(classes.length === 0 || subjects.length === 0 || teachers.length === 0) && (
              <AcademicNotice error>সময়সূচি যোগের আগে ক্লাস, বিষয় ও সক্রিয় শিক্ষক তৈরি করুন।</AcademicNotice>
            )}
            {(createRoutine.isPending || updateRoutine.isPending) && <AcademicNotice>সময়সূচি সংরক্ষণ হচ্ছে…</AcademicNotice>}
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>বাতিল</Button>
              <Button type="submit" disabled={isLoading || createRoutine.isPending || updateRoutine.isPending}>
                {editing ? "হালনাগাদ" : "সংরক্ষণ"}
              </Button>
            </div>
          </form>
        </SheetContent>
      </Sheet>
    </>
  );
}