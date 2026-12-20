"use client";

import { useMemo, useRef, useState, type FormEvent } from "react";
import {
  AlarmClock,
  BookOpen,
  CalendarDays,
  Clock3,
  Download,
  Printer,
  Plus,
  Search,
  Trash2,
  UsersRound,
} from "lucide-react";
import {
  timetableHooks,
  useAllClasses,
  useAllClassSubjects,
  useAllSubjects,
  useAllTeachers,
  useAllTimetables,
} from "@/hooks/api-hooks";
import { getApiErrorMessage } from "@/server/api-client";
import { exportCsv, printReport } from "@/lib/report-export";
import { madrasaContent } from "@/content";
import {
  AcademicYearFilter,
  useAcademicYearFilter,
} from "@/components/academic-year-filter";
import {
  timetableBatchCreateSchema,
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
  formatClassLabel,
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
  shift: "morning" | "day" | "evening" | "night";
  academicYear: string;
};
type Subject = { id: string; name: string; code: string };
type Teacher = { id: string; name: string; nameBn: string; teacherId: string };
type ClassSubject = {
  id: string;
  classId: string;
  subjectId: string;
  teacherId: string;
};
type Timetable = TimetableCreate & { id: string };
type DayOfWeek = TimetableCreate["dayOfWeek"];
type RoutineDraft = {
  key: number;
  dayOfWeek: DayOfWeek;
  subjectId: string;
  startTime: string;
  endTime: string;
  room: string;
};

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
const emptyAssignments: ClassSubject[] = [];
const formatTime = (time: string) => time.slice(0, 5);
const formatClock = (time: string) => {
  const [hours, minutes] = formatTime(time).split(":").map(Number);
  return `${hours % 12 || 12}:${String(minutes).padStart(2, "0")} ${hours < 12 ? "AM" : "PM"}`;
};
const classLabel = formatClassLabel;

export function RoutinesPage() {
  const [classFilter, setClassFilter] = useState("all");
  const academicYear = useAcademicYearFilter();
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Timetable | null>(null);
  const [formError, setFormError] = useState("");
  const [formClassId, setFormClassId] = useState("");
  const [drafts, setDrafts] = useState<RoutineDraft[]>([]);
  const nextDraftKey = useRef(1);

  const routinesQuery = useAllTimetables();
  const classesQuery = useAllClasses();
  const assignmentsQuery = useAllClassSubjects();
  const subjectsQuery = useAllSubjects();
  const teachersQuery = useAllTeachers();
  const createRoutine = timetableHooks.useCreate();
  const createRoutineBatch = timetableHooks.useCreateBatch();
  const updateRoutine = timetableHooks.useUpdate();
  const deleteRoutine = timetableHooks.useDelete();

  const routines = (routinesQuery.data?.data ?? emptyRecords) as Timetable[];
  const classes = (classesQuery.data?.data ?? emptyClasses) as ClassRecord[];
  const assignments = (assignmentsQuery.data?.data ?? emptyAssignments) as ClassSubject[];
  const subjects = (subjectsQuery.data?.data ?? emptySubjects) as Subject[];
  const teachers = (teachersQuery.data?.data ?? emptyTeachers) as Teacher[];
  const yearClasses = classes.filter(
    (record) =>
      academicYear.year === "all" ||
      record.academicYear === academicYear.year,
  );
  const classMap = useMemo(() => new Map(classes.map((item) => [item.id, item])), [classes]);
  const subjectMap = useMemo(() => new Map(subjects.map((item) => [item.id, item])), [subjects]);
  const teacherMap = useMemo(() => new Map(teachers.map((item) => [item.id, item])), [teachers]);
  const classAssignments = assignments.filter(
    (assignment) => assignment.classId === formClassId,
  );
  const assignmentBySubject = new Map(
    classAssignments.map((assignment) => [assignment.subjectId, assignment]),
  );
  const query = search.trim().toLocaleLowerCase();
  const filtered = routines
    .filter((record) => yearClasses.some((item) => item.id === record.classId))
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
    routinesQuery.error ??
    classesQuery.error ??
    assignmentsQuery.error ??
    subjectsQuery.error ??
    teachersQuery.error;
  const isLoading =
    routinesQuery.isPending ||
    classesQuery.isPending ||
    assignmentsQuery.isPending ||
    subjectsQuery.isPending ||
    teachersQuery.isPending;
  const mutationError =
    createRoutine.error ??
    createRoutineBatch.error ??
    updateRoutine.error ??
    deleteRoutine.error;
  const periodByRecordId = new Map<string, number>();
  for (const day of days) {
    const classIds = new Set(
      filtered
        .filter((record) => record.dayOfWeek === day.key)
        .map((record) => record.classId),
    );
    for (const classId of classIds) {
      filtered
        .filter(
          (record) =>
            record.dayOfWeek === day.key && record.classId === classId,
        )
        .sort(
          (a, b) =>
            minutesFromTime(a.startTime) - minutesFromTime(b.startTime),
        )
        .forEach((record, index) => periodByRecordId.set(record.id, index + 1));
    }
  }
  const draftPeriodByKey = new Map<number, number>();
  for (const day of days) {
    drafts
      .filter((draft) => draft.dayOfWeek === day.key)
      .slice()
      .sort(
        (a, b) =>
          minutesFromTime(a.startTime) - minutesFromTime(b.startTime),
      )
      .forEach((draft, index) => draftPeriodByKey.set(draft.key, index + 1));
  }
  const tableClassIds =
    classFilter === "all"
      ? [...new Set(filtered.map((record) => record.classId))].sort((a, b) =>
          classLabel(classMap.get(a)).localeCompare(classLabel(classMap.get(b))),
        )
      : [classFilter];
  const classTables = tableClassIds.map((classId) => ({
    classId,
    records: filtered.filter((record) => record.classId === classId),
  }));
  const maxPeriodCount = Math.max(
    0,
    ...classTables.map((table) =>
      Math.max(
        0,
        ...table.records.map((record) => periodByRecordId.get(record.id) ?? 0),
      ),
    ),
  );
  const periodHeaders = Array.from(
    { length: maxPeriodCount },
    (_, index) => `পিরিয়ড ${index + 1}`,
  );
  const reportHeaders = [
    ...(classFilter === "all" ? ["ক্লাস"] : []),
    "বার",
    ...periodHeaders,
  ];
  const periodCell = (classId: string, day: DayOfWeek, period: number) => {
    const record = filtered.find(
      (item) =>
        item.classId === classId &&
        item.dayOfWeek === day &&
        periodByRecordId.get(item.id) === period,
    );
    if (!record) return "—";
    const subject = subjectMap.get(record.subjectId)?.name ?? "বিষয় তথ্য নেই";
    const teacher =
      teacherMap.get(record.teacherId)?.nameBn ??
      teacherMap.get(record.teacherId)?.name ??
      "শিক্ষক তথ্য নেই";
    return `${subject} (${formatClock(record.startTime)} - ${formatClock(record.endTime)}) · ${teacher}${record.room ? ` · ${record.room}` : ""}`;
  };
  const reportRows = classTables.flatMap((table) =>
    days.map((day) => [
      ...(classFilter === "all" ? [classLabel(classMap.get(table.classId))] : []),
      day.label,
      ...periodHeaders.map((_, index) =>
        periodCell(table.classId, day.key, index + 1),
      ),
    ]),
  );

  const openForm = (record?: Timetable) => {
    setEditing(record ?? null);
    setFormClassId(record?.classId ?? "");
    setDrafts(
      record
        ? [
            {
              key: 0,
              dayOfWeek: record.dayOfWeek,
              subjectId: record.subjectId,
              startTime: formatTime(record.startTime),
              endTime: formatTime(record.endTime),
              room: record.room ?? "",
            },
          ]
        : [
            {
              key: 0,
              dayOfWeek: "saturday",
              subjectId: "",
              startTime: "08:00",
              endTime: "08:45",
              room: "",
            },
          ],
    );
    nextDraftKey.current = 1;
    setFormError("");
    setOpen(true);
  };
  const updateDraft = <K extends keyof Omit<RoutineDraft, "key">>(
    key: number,
    field: K,
    value: RoutineDraft[K],
  ) => {
    setDrafts((current) =>
      current.map((draft) =>
        draft.key === key ? { ...draft, [field]: value } : draft,
      ),
    );
    setFormError("");
  };
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = timetableBatchCreateSchema.safeParse({
      classId: formClassId,
      entries: drafts.map(({ dayOfWeek, subjectId, startTime, endTime, room }) => ({
        dayOfWeek,
        subjectId,
        startTime,
        endTime,
        room: room.trim() || null,
      })),
    });
    if (!parsed.success) {
      setFormError(
        parsed.error.issues[0]?.message ??
          "প্রতিটি পিরিয়ডের বার, বিষয় ও সময় যাচাই করুন।",
      );
      return;
    }
    const resolvedEntries = parsed.data.entries.map((entry) => {
      const assignment = assignmentBySubject.get(entry.subjectId);
      return assignment ? { ...entry, teacherId: assignment.teacherId } : null;
    });
    if (resolvedEntries.some((entry) => !entry)) {
      setFormError("নির্বাচিত বিষয়টি এই ক্লাসে শিক্ষকসহ বরাদ্দ নেই।");
      return;
    }

    for (let index = 0; index < parsed.data.entries.length; index += 1) {
      const entry = parsed.data.entries[index];
      if (
        minutesFromTime(entry.startTime) >= 24 * 60 ||
        minutesFromTime(entry.endTime) < 0 ||
        minutesFromTime(entry.startTime) < 0 ||
        minutesFromTime(entry.endTime) > 24 * 60 - 1 ||
        minutesFromTime(entry.endTime) <= minutesFromTime(entry.startTime)
      ) {
        setFormError("প্রতিটি পিরিয়ডের শেষ সময় শুরুর সময়ের পরে হতে হবে।");
        return;
      }
      const current = resolvedEntries[index];
      if (!current) return;
      const others = [
        ...routines.filter((record) => record.id !== editing?.id),
        ...resolvedEntries.slice(0, index).flatMap((record) =>
          record
            ? [
                {
                  ...record,
                  classId: formClassId,
                },
              ]
            : [],
        ),
      ];
      const conflict = others.find((record) => {
        if (record.dayOfWeek !== entry.dayOfWeek) return false;
        const overlaps =
          minutesFromTime(entry.startTime) < minutesFromTime(record.endTime) &&
          minutesFromTime(entry.endTime) > minutesFromTime(record.startTime);
        return overlaps && record.classId === formClassId;
      });
      if (conflict) {
        setFormError(
          `এই ক্লাসের ${formatTime(conflict.startTime)}–${formatTime(conflict.endTime)} সময়ে আরেকটি পিরিয়ড আছে।`,
        );
        return;
      }
    }
    const onSuccess = () => setOpen(false);
    if (editing) {
      const entry = parsed.data.entries[0];
      const assignment = entry ? assignmentBySubject.get(entry.subjectId) : null;
      if (!entry || !assignment) {
        setFormError("বিষয় ও শিক্ষক বরাদ্দ নির্বাচন করুন।");
        return;
      }
      const update = timetableCreateSchema.safeParse({
        classId: formClassId,
        ...entry,
        teacherId: assignment.teacherId,
      });
      if (!update.success) {
        setFormError(update.error.issues[0]?.message ?? "রুটিনের তথ্য যাচাই করুন।");
        return;
      }
      updateRoutine.mutate({ id: editing.id, data: update.data }, { onSuccess });
    } else {
      createRoutineBatch.mutate(parsed.data, { onSuccess });
    }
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
        <CardContent className="grid gap-2 p-3 sm:grid-cols-[minmax(220px,1fr)_190px_230px_auto] sm:p-4">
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
          <AcademicYearFilter
            value={academicYear.year}
            years={academicYear.years}
            onChange={(value) => {
              academicYear.setYear(value);
              setClassFilter("all");
            }}
            className="h-9 bg-white text-xs"
          />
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
              {yearClasses.map((record) => (
                <SelectItem key={record.id} value={record.id}>{classLabel(record)}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <div className="flex flex-wrap gap-2">
            <Button permissionAction="create" className="h-9 text-xs" onClick={() => openForm()}>
              <Plus /> নতুন রুটিন
            </Button>
            <Button variant="outline" className="h-9 text-xs" onClick={() => exportCsv("routine.csv", reportHeaders, reportRows)}>
              <Download /> Export CSV
            </Button>
            <Button
              variant="outline"
              className="h-9 text-xs"
              onClick={() =>
                printReport(
                  "সাপ্তাহিক ক্লাস রুটিন",
                  reportHeaders,
                  reportRows,
                  {
                    institutionName: madrasaContent.name,
                    institutionPhone: madrasaContent.phone,
                    institutionAddress: madrasaContent.address,
                    description: `শ্রেণি: ${classFilter === "all" ? "সকল শ্রেণি" : classLabel(classMap.get(classFilter))}`,
                    pageSize: "A4 landscape",
                  },
                )
              }
            >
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
            <div className="space-y-4">
              {classTables.map(({ classId, records }) => (
                <section key={classId} className="space-y-2">
                  {classFilter === "all" && (
                    <h3 className="text-xs font-bold text-emerald-900">
                      {classLabel(classMap.get(classId))}
                    </h3>
                  )}
                  <div className="overflow-x-auto rounded-md border border-emerald-900/10">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="min-w-24">Day</TableHead>
                          {periodHeaders.map((header) => (
                            <TableHead key={header} className="min-w-48">
                              {header}
                            </TableHead>
                          ))}
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {days.map((day) => (
                          <TableRow key={`${classId}-${day.key}`}>
                            <TableCell className="whitespace-nowrap align-top">
                              <span className="block text-xs font-semibold">
                                {day.english}
                              </span>
                              <span className="text-[10px] text-muted-foreground">
                                {day.label}
                              </span>
                            </TableCell>
                            {periodHeaders.map((header, index) => {
                              const record = records.find(
                                (item) =>
                                  item.dayOfWeek === day.key &&
                                  periodByRecordId.get(item.id) === index + 1,
                              );
                              const subject = record
                                ? subjectMap.get(record.subjectId)
                                : undefined;
                              const teacher = record
                                ? teacherMap.get(record.teacherId)
                                : undefined;
                              return (
                                <TableCell
                                  key={`${day.key}-${header}`}
                                  className="min-w-48 align-top"
                                >
                                  {record ? (
                                    <div className="space-y-1">
                                      <p className="text-xs font-semibold">
                                        {subject?.name ?? "বিষয় তথ্য নেই"}
                                      </p>
                                      <p className="whitespace-nowrap text-[10px] text-muted-foreground">
                                        ({formatClock(record.startTime)} -{" "}
                                        {formatClock(record.endTime)})
                                      </p>
                                      <p className="text-[10px] font-medium">
                                        {teacher?.nameBn ??
                                          teacher?.name ??
                                          "শিক্ষক তথ্য নেই"}
                                      </p>
                                      {record.room && (
                                        <p className="text-[9px] text-muted-foreground">
                                          কক্ষ: {record.room}
                                        </p>
                                      )}
                                      <AcademicRecordActions
                                        label="পিরিয়ড"
                                        onEdit={() => openForm(record)}
                                        onDelete={() =>
                                          deleteRoutine.mutate(record.id)
                                        }
                                        deleting={deleteRoutine.isPending}
                                      />
                                    </div>
                                  ) : (
                                    <span className="text-xs text-muted-foreground">
                                      —
                                    </span>
                                  )}
                                </TableCell>
                              );
                            })}
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </section>
              ))}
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
              একই দিনে একই ক্লাসের সময় পরস্পর মিলে গেলে সংরক্ষণ বন্ধ হবে। ভিন্ন ক্লাসের রুটিন আলাদাভাবে নির্ধারণ করা যাবে।
            </p>
          </CardContent>
        </Card>
      </section>

      <Sheet
        open={open}
        onOpenChange={(value) => {
          setOpen(value);
          if (!value) setFormError("");
        }}
      >
        <SheetContent className="overflow-y-auto sm:max-w-lg">
          <SheetHeader>
            <SheetTitle>
              {editing ? "পিরিয়ড সম্পাদনা" : "সাপ্তাহিক রুটিন তৈরি"}
            </SheetTitle>
            <SheetDescription>
              ক্লাস বেছে প্রতিটি পিরিয়ডের বার, বিষয় ও সময় দিন। শিক্ষক ক্লাসে
              বিষয় বরাদ্দ থেকে স্বয়ংক্রিয়ভাবে আসবে।
            </SheetDescription>
          </SheetHeader>
          <form
            key={editing?.id ?? "new"}
            onSubmit={submit}
            className="space-y-4 px-4 pb-5"
          >
            <label className="block space-y-1 text-xs">
              ক্লাস
              <Select
                value={formClassId || "empty"}
                onValueChange={(value) => {
                  setFormClassId(value === "empty" ? "" : (value ?? ""));
                  setDrafts((current) =>
                    current.map((draft) => ({ ...draft, subjectId: "" })),
                  );
                  setFormError("");
                }}
              >
                <SelectTrigger className="h-9 w-full bg-white text-xs">
                  <SelectValue>
                    {formClassId
                      ? classLabel(classMap.get(formClassId))
                      : "ক্লাস নির্বাচন করুন"}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="empty">ক্লাস নির্বাচন করুন</SelectItem>
                  {classes.map((record) => (
                    <SelectItem key={record.id} value={record.id}>
                      {classLabel(record)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </label>
            {drafts.map((draft, index) => {
              const assignment = assignmentBySubject.get(draft.subjectId);
              const teacher = assignment
                ? teacherMap.get(assignment.teacherId)
                : undefined;
              return (
                <section
                  key={draft.key}
                  className="space-y-3 rounded-lg border border-emerald-900/10 bg-emerald-50/40 p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xs font-bold">
                      {days.find((day) => day.key === draft.dayOfWeek)?.label} ·
                      পিরিয়ড {draftPeriodByKey.get(draft.key) ?? index + 1}
                    </h3>
                    {!editing && drafts.length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        aria-label="পিরিয়ড বাদ দিন"
                        onClick={() =>
                          setDrafts((current) =>
                            current.filter((item) => item.key !== draft.key),
                          )
                        }
                      >
                        <Trash2 />
                      </Button>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <label className="block space-y-1 text-xs">
                      বার
                      <select
                        value={draft.dayOfWeek}
                        onChange={(event) =>
                          updateDraft(
                            draft.key,
                            "dayOfWeek",
                            event.target.value as DayOfWeek,
                          )
                        }
                        className="h-9 w-full rounded-md border border-input bg-white px-2 text-xs"
                      >
                        {days.map((day) => (
                          <option key={day.key} value={day.key}>
                            {day.label}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="block space-y-1 text-xs">
                      বিষয়
                      <select
                        value={draft.subjectId}
                        disabled={!formClassId}
                        onChange={(event) =>
                          updateDraft(draft.key, "subjectId", event.target.value)
                        }
                        className="h-9 w-full rounded-md border border-input bg-white px-2 text-xs disabled:opacity-60"
                      >
                        <option value="">বিষয় নির্বাচন করুন</option>
                        {classAssignments.map((item) => {
                          const subject = subjectMap.get(item.subjectId);
                          return subject ? (
                            <option key={subject.id} value={subject.id}>
                              {subject.code
                                ? `${subject.name} · ${subject.code}`
                                : subject.name}
                            </option>
                          ) : null;
                        })}
                      </select>
                    </label>
                  </div>
                  <div className="rounded-md border border-emerald-900/10 bg-white px-3 py-2 text-xs">
                    <span className="text-muted-foreground">বরাদ্দকৃত শিক্ষক: </span>
                    <span className="font-semibold">
                      {teacher
                        ? `${teacher.nameBn || teacher.name} · ${teacher.teacherId}`
                        : "বিষয় নির্বাচন করলে দেখাবে"}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <label className="block space-y-1 text-xs">
                      শুরুর সময়
                      <Input
                        type="time"
                        required
                        value={draft.startTime}
                        onChange={(event) =>
                          updateDraft(draft.key, "startTime", event.target.value)
                        }
                        className="bg-white"
                      />
                    </label>
                    <label className="block space-y-1 text-xs">
                      শেষের সময়
                      <Input
                        type="time"
                        required
                        value={draft.endTime}
                        onChange={(event) =>
                          updateDraft(draft.key, "endTime", event.target.value)
                        }
                        className="bg-white"
                      />
                    </label>
                  </div>
                  <label className="block space-y-1 text-xs">
                    কক্ষ / রুম (ঐচ্ছিক)
                    <Input
                      value={draft.room}
                      onChange={(event) =>
                        updateDraft(draft.key, "room", event.target.value)
                      }
                      className="bg-white"
                    />
                  </label>
                </section>
              );
            })}
            {!editing && (
              <Button
                type="button"
                variant="outline"
                className="w-full"
                disabled={!formClassId || drafts.length >= 100}
                onClick={() => {
                  const key = nextDraftKey.current++;
                  setDrafts((current) => [
                    ...current,
                    {
                      key,
                      dayOfWeek: "saturday",
                      subjectId: "",
                      startTime: "08:00",
                      endTime: "08:45",
                      room: "",
                    },
                  ]);
                }}
              >
                <Plus /> আরও পিরিয়ড যোগ করুন
              </Button>
            )}
            {formError && <AcademicNotice error>{formError}</AcademicNotice>}
            {mutationError && <AcademicNotice error>{getApiErrorMessage(mutationError)}</AcademicNotice>}
            {formClassId && classAssignments.length === 0 && (
              <AcademicNotice error>
                এই ক্লাসে বিষয় ও শিক্ষক বরাদ্দ নেই। আগে ক্লাসের বিষয়-শিক্ষক বরাদ্দ
                সম্পন্ন করুন।
              </AcademicNotice>
            )}
            {(createRoutineBatch.isPending ||
              updateRoutine.isPending) && (
              <AcademicNotice>রুটিন সংরক্ষণ হচ্ছে…</AcademicNotice>
            )}
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>বাতিল</Button>
              <Button
                permissionAction={editing ? "update" : "create"}
                type="submit"
                disabled={
                  isLoading ||
                  !formClassId ||
                  !classAssignments.length ||
                  createRoutineBatch.isPending ||
                  updateRoutine.isPending
                }
              >
                {editing ? "হালনাগাদ" : "রুটিন সংরক্ষণ"}
              </Button>
            </div>
          </form>
        </SheetContent>
      </Sheet>
    </>
  );
}