"use client";

import { useMemo, useState, type FormEvent } from "react";
import {
  Award,
  BookOpenCheck,
  CalendarDays,
  ClipboardList,
  Download,
  Plus,
  Printer,
  Search,
  Trash2,
  UsersRound,
} from "lucide-react";
import { madrasaContent } from "@/content";
import {
  examHooks,
  examResultHooks,
  examScheduleHooks,
  useAllClasses,
  useAllClassSubjects,
  useAllExamSchedules,
  useAllExamResults,
  useAllExams,
  useAllStudents,
  useAllSubjects,
} from "@/hooks/api-hooks";
import { getApiErrorMessage } from "@/server/api-client";
import { exportCsv, printReport } from "@/lib/report-export";
import {
  examCreateSchema,
  examResultCreateSchema,
  examScheduleCreateSchema,
  type ExamCreate,
  type ExamResultCreate,
  type ExamScheduleCreate,
} from "@/validators/exam";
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
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AcademicMetric,
  AcademicNotice,
  AcademicPagination,
  AcademicRecordActions,
  bnNumber,
  formatDate,
  localDate,
} from "@/components/academic-ui";

type Exam = ExamCreate & { id: string };
type ExamResult = ExamResultCreate & { id: string };
type ExamSchedule = ExamScheduleCreate & { id: string };
type ScheduleDraft = {
  key: string;
  subjectId: string;
  examDate: string;
  startTime: string;
  endTime: string;
};
type Student = {
  id: string;
  name: string;
  nameBn: string;
  studentId: string;
  classId: string;
  rollNumber: string;
};
type ClassRecord = {
  id: string;
  name: string;
  section?: string | null;
  academicYear: string;
};
type Subject = { id: string; name: string; code: string };
type ClassSubject = { id: string; classId: string; subjectId: string };
type ScoreboardEntry = {
  student: Student;
  subjectResults: Map<string, ExamResult>;
  totalMarks: number;
};
type Editing =
  | { kind: "exam"; record: Exam }
  | { kind: "result"; record: ExamResult }
  | null;
type Tab = "results" | "exams";

const emptyExams: Exam[] = [];
const emptyResults: ExamResult[] = [];
const emptySchedules: ExamSchedule[] = [];
const emptyStudents: Student[] = [];
const emptyClasses: ClassRecord[] = [];
const emptySubjects: Subject[] = [];
const emptyAssignments: ClassSubject[] = [];

const gradeFor = (marks: number, total: number) => {
  const percentage = total > 0 ? (marks / total) * 100 : 0;
  if (percentage >= 80) return "A+";
  if (percentage >= 70) return "A";
  if (percentage >= 60) return "A-";
  if (percentage >= 50) return "B";
  if (percentage >= 40) return "C";
  if (percentage >= 33) return "D";
  return "F";
};
const className = (record?: ClassRecord) =>
  record
    ? `${record.name}${record.section ? ` · ${record.section}` : ""} · ${record.academicYear}`
    : "ক্লাস তথ্য নেই";

export function ExamsPage() {
  const [tab, setTab] = useState<Tab>("results");
  const [examPage, setExamPage] = useState(1);
  const [resultPage, setResultPage] = useState(1);
  const [search, setSearch] = useState("");
  const [scoreClassId, setScoreClassId] = useState("");
  const [scoreExamId, setScoreExamId] = useState("");
  const [entryStudentId, setEntryStudentId] = useState("");
  const [scheduleClassId, setScheduleClassId] = useState("");
  const [scheduleName, setScheduleName] = useState("");
  const [scheduleYear, setScheduleYear] = useState("");
  const [scheduleDrafts, setScheduleDrafts] = useState<ScheduleDraft[]>([]);
  const [scheduleEditingName, setScheduleEditingName] = useState(false);
  const [scheduleError, setScheduleError] = useState("");
  const [scheduleMessage, setScheduleMessage] = useState("");
  const [open, setOpen] = useState(false);
  const [formKind, setFormKind] = useState<"exam" | "result">("result");
  const [editing, setEditing] = useState<Editing>(null);
  const [selectedExamId, setSelectedExamId] = useState("");
  const [formError, setFormError] = useState("");
  const pageSize = 10;

  const exams = useAllExams();
  const results = useAllExamResults();
  const schedules = useAllExamSchedules();
  const students = useAllStudents();
  const classes = useAllClasses();
  const subjects = useAllSubjects();
  const assignments = useAllClassSubjects();
  const createExam = examHooks.useCreate();
  const updateExam = examHooks.useUpdate();
  const deleteExam = examHooks.useDelete();
  const createResult = examResultHooks.useCreate();
  const updateResult = examResultHooks.useUpdate();
  const deleteResult = examResultHooks.useDelete();
  const createSchedule = examScheduleHooks.useCreate();
  const updateSchedule = examScheduleHooks.useUpdate();
  const deleteSchedule = examScheduleHooks.useDelete();

  const examRows = (exams.data?.data ?? emptyExams) as Exam[];
  const resultRows = (results.data?.data ?? emptyResults) as ExamResult[];
  const scheduleRows = (schedules.data?.data ?? emptySchedules) as ExamSchedule[];
  const studentRows = (students.data?.data ?? emptyStudents) as Student[];
  const classRows = (classes.data?.data ?? emptyClasses) as ClassRecord[];
  const subjectRows = (subjects.data?.data ?? emptySubjects) as Subject[];
  const assignmentRows = (assignments.data?.data ?? emptyAssignments) as ClassSubject[];
  const examMap = useMemo(() => new Map(examRows.map((item) => [item.id, item])), [examRows]);
  const classMap = useMemo(() => new Map(classRows.map((item) => [item.id, item])), [classRows]);

  const resultSearch = search.trim().toLocaleLowerCase();
  const scoreExam = examMap.get(scoreExamId);
  const scoreSubjects = useMemo(() => {
    if (!scoreClassId) return [];
    const assignedIds = assignmentRows
      .filter((record) => record.classId === scoreClassId)
      .map((record) => record.subjectId);
    const resultSubjectIds = resultRows
      .filter((record) => record.examId === scoreExamId)
      .map((record) => record.subjectId);
    const subjectIds = new Set([...assignedIds, ...resultSubjectIds]);
    return subjectRows.filter((subject) => subjectIds.has(subject.id));
  }, [assignmentRows, resultRows, scoreClassId, scoreExamId, subjectRows]);
  const scoreboardRows = useMemo(() => {
    if (!scoreClassId || !scoreExam || scoreExam.classId !== scoreClassId) return [];
    const studentsWithResults = new Set(
      resultRows
        .filter((result) => result.examId === scoreExam.id)
        .map((result) => result.studentId),
    );
    return studentRows
      .filter(
        (student) =>
          student.classId === scoreClassId || studentsWithResults.has(student.id),
      )
      .filter((student) => {
        const label = `${student.name} ${student.nameBn} ${student.studentId} ${student.rollNumber}`;
        return !resultSearch || label.toLocaleLowerCase().includes(resultSearch);
      })
      .map((student) => {
        const subjectResults = new Map(
          resultRows
            .filter((result) =>
              result.examId === scoreExam.id &&
              result.studentId === student.id &&
              scoreSubjects.some((subject) => subject.id === result.subjectId),
            )
            .map((result) => [result.subjectId, result]),
        );
        const totalMarks = [...subjectResults.values()].reduce(
          (sum, result) => sum + Number(result.marksObtained),
          0,
        );
        return { student, subjectResults, totalMarks };
      })
      .sort((a, b) => b.totalMarks - a.totalMarks ||
        a.student.name.localeCompare(b.student.name, "bn"));
  }, [resultRows, resultSearch, scoreClassId, scoreExam, scoreSubjects, studentRows]);
  const filteredExams = examRows.filter((exam) => {
    const classRecord = classMap.get(exam.classId);
    return !resultSearch || `${exam.name} ${exam.academicYear} ${className(classRecord)}`.toLocaleLowerCase().includes(resultSearch);
  });
  const currentRows = tab === "results" ? scoreboardRows : filteredExams;
  const currentPage = tab === "results" ? resultPage : examPage;
  const pageCount = Math.ceil(currentRows.length / pageSize);
  const pageRows = currentRows.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const today = localDate();
  const upcomingCount = examRows.filter((exam) => exam.examDate.slice(0, 10) >= today).length;
  const completedCount = examRows.filter((exam) => exam.examDate.slice(0, 10) < today).length;
  const average = resultRows.length
    ? resultRows.reduce((sum, item) => sum + Number(item.marksObtained) / Number(item.totalMarks), 0) /
      resultRows.length * 100
    : null;

  const openForm = (kind: "exam" | "result", record?: Exam | ExamResult) => {
    setFormKind(kind);
    setEditing(
      !record
        ? null
        : kind === "exam"
          ? { kind, record: record as Exam }
          : { kind, record: record as ExamResult },
    );
    setSelectedExamId(kind === "result" ? (record as ExamResult | undefined)?.examId ?? "" : "");
    setEntryStudentId(kind === "result" ? (record as ExamResult | undefined)?.studentId ?? "" : "");
    setFormError("");
    setOpen(true);
  };
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    if (formKind === "exam") {
      const parsed = examCreateSchema.safeParse({
        name: data.get("name"),
        classId: data.get("classId"),
        examDate: data.get("examDate"),
        academicYear: data.get("academicYear"),
      });
      if (!parsed.success) {
        setFormError(parsed.error.issues[0]?.message ?? "পরীক্ষার তথ্য যাচাই করুন।");
        return;
      }
      const onSuccess = () => setOpen(false);
      if (editing?.kind === "exam") updateExam.mutate({ id: editing.record.id, data: parsed.data }, { onSuccess });
      else createExam.mutate(parsed.data, { onSuccess });
      return;
    }

    const marksObtained = Number(data.get("marksObtained"));
    const totalMarks = Number(data.get("totalMarks"));
    if (marksObtained > totalMarks) {
      setFormError("প্রাপ্ত নম্বর মোট নম্বরের বেশি হতে পারবে না।");
      return;
    }
    const parsed = examResultCreateSchema.safeParse({
      examId: data.get("examId"),
      studentId: data.get("studentId"),
      subjectId: data.get("subjectId"),
      marksObtained,
      totalMarks,
      grade: gradeFor(marksObtained, totalMarks),
      remarks: String(data.get("remarks") ?? "").trim() || null,
    });
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? "নম্বরের তথ্য যাচাই করুন।");
      return;
    }
    const duplicate = resultRows.some((record) =>
      record.examId === parsed.data.examId &&
      record.studentId === parsed.data.studentId &&
      record.subjectId === parsed.data.subjectId &&
      record.id !== (editing?.kind === "result" ? editing.record.id : ""),
    );
    if (duplicate) {
      setFormError("এই পরীক্ষা, শিক্ষার্থী ও বিষয়ের ফলাফল আগে থেকেই নথিভুক্ত আছে।");
      return;
    }
    const onSuccess = () => setOpen(false);
    if (editing?.kind === "result") updateResult.mutate({ id: editing.record.id, data: parsed.data }, { onSuccess });
    else createResult.mutate(parsed.data, { onSuccess });
  };
  const mutationError =
    createExam.error ?? updateExam.error ?? deleteExam.error ??
    createResult.error ?? updateResult.error ?? deleteResult.error;
  const isSaving = createExam.isPending || updateExam.isPending || createResult.isPending || updateResult.isPending;
  const isLoading = exams.isPending || results.isPending || schedules.isPending || students.isPending || classes.isPending || subjects.isPending || assignments.isPending;
  const dataError = exams.error ?? results.error ?? schedules.error ?? students.error ?? classes.error ?? subjects.error ?? assignments.error;
  const scheduleSubjects = subjectRows.filter((subject) =>
    assignmentRows.some((assignment) =>
      assignment.classId === scheduleClassId && assignment.subjectId === subject.id,
    ),
  );
  const visibleSchedules = scheduleRows
    .filter((record) => !scheduleClassId || record.classId === scheduleClassId)
    .slice()
    .sort((a, b) => a.examDate.localeCompare(b.examDate) || a.startTime.localeCompare(b.startTime));

  const selectedExam = examMap.get(selectedExamId);
  const eligibleStudents = selectedExam
    ? studentRows.filter((student) => student.classId === selectedExam.classId)
    : studentRows;
  const eligibleSubjectIds = selectedExam
    ? new Set(assignmentRows.filter((item) => item.classId === selectedExam.classId).map((item) => item.subjectId))
    : new Set<string>();
  const eligibleSubjects = eligibleSubjectIds.size
    ? subjectRows.filter((subject) => eligibleSubjectIds.has(subject.id))
    : subjectRows;
  const scoreReportHeaders = [
    "মেধাক্রম",
    "শিক্ষার্থী",
    ...scoreSubjects.map((subject) => subject.name),
    "মোট নম্বর",
  ];
  const scoreReportRows = scoreboardRows.map((entry, index) => [
    index + 1,
    `${entry.student.nameBn || entry.student.name} · রোল ${entry.student.rollNumber}`,
    ...scoreSubjects.map((subject) => {
      const result = entry.subjectResults.get(subject.id);
      return result
        ? `${Number(result.marksObtained)}/${Number(result.totalMarks)}`
        : "—";
    }),
    entry.totalMarks,
  ]);
  const oralTemplateHeaders = [
    "শিক্ষার্থী",
    "রোল",
    ...scoreSubjects.map((subject) => subject.name),
  ];
  const oralTemplateRows = studentRows
    .filter((student) => student.classId === scoreClassId)
    .sort((a, b) => a.rollNumber.localeCompare(b.rollNumber, undefined, { numeric: true }))
    .map((student) => [
      student.nameBn || student.name,
      student.rollNumber,
      ...scoreSubjects.map(() => ""),
    ]);
  const openScoreEntry = (studentId?: string) => {
    setEntryStudentId(studentId ?? "");
    setFormKind("result");
    setEditing(null);
    setSelectedExamId(scoreExamId);
    setFormError("");
    setOpen(true);
  };
  const chooseScheduleClass = (classId: string) => {
    setScheduleClassId(classId);
    setScheduleYear(classMap.get(classId)?.academicYear ?? "");
    setScheduleName("");
    setScheduleEditingName(false);
    setScheduleError("");
    setScheduleMessage("");
    setScheduleDrafts(assignmentRows
      .filter((record) => record.classId === classId)
      .map((record) => ({
        key: `${record.subjectId}-${crypto.randomUUID()}`,
        subjectId: record.subjectId,
        examDate: localDate(),
        startTime: "09:00",
        endTime: "10:00",
      })));
  };
  const saveSchedules = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setScheduleError("");
    setScheduleMessage("");
    if (!scheduleClassId || !scheduleName.trim() || !scheduleYear.trim() || scheduleDrafts.length === 0) {
      setScheduleError("পরীক্ষার নাম, ক্লাস, শিক্ষাবর্ষ ও অন্তত একটি বিষয় যোগ করুন।");
      return;
    }
    if (new Set(scheduleDrafts.map((row) => row.subjectId)).size !== scheduleDrafts.length) {
      setScheduleError("একই বিষয় একাধিকবার যোগ করা যাবে না।");
      return;
    }
    let saved = 0;
    try {
      for (const draft of scheduleDrafts) {
        if (draft.endTime <= draft.startTime) {
          setScheduleError("প্রতিটি বিষয়ের শেষ সময় শুরুর সময়ের পরে হতে হবে।");
          return;
        }
        const parsed = examScheduleCreateSchema.safeParse({
          name: scheduleName,
          classId: scheduleClassId,
          subjectId: draft.subjectId,
          academicYear: scheduleYear,
          examDate: draft.examDate,
          startTime: draft.startTime,
          endTime: draft.endTime,
        });
        if (!parsed.success) {
          setScheduleError(parsed.error.issues[0]?.message ?? "পরীক্ষার সময়সূচির তথ্য যাচাই করুন।");
          return;
        }
        const existing = scheduleRows.find((record) =>
          record.classId === scheduleClassId &&
          record.subjectId === draft.subjectId &&
          record.name === parsed.data.name &&
          record.academicYear === parsed.data.academicYear,
        );
        if (existing) {
          await updateSchedule.mutateAsync({ id: existing.id, data: parsed.data });
        } else {
          await createSchedule.mutateAsync(parsed.data);
        }
        saved += 1;
      }
      if (scheduleEditingName) {
        const draftSubjectIds = new Set(scheduleDrafts.map((row) => row.subjectId));
        for (const existing of scheduleRows.filter((record) =>
          record.classId === scheduleClassId &&
          record.name === scheduleName.trim() &&
          record.academicYear === scheduleYear.trim() &&
          !draftSubjectIds.has(record.subjectId),
        )) {
          await deleteSchedule.mutateAsync(existing.id);
        }
      }
      setScheduleMessage(`${bnNumber.format(saved)}টি বিষয়ের সময়সূচি সংরক্ষণ হয়েছে।`);
    } catch (error) {
      setScheduleError(
        `${saved > 0 ? `${bnNumber.format(saved)}টি বিষয় আগে সংরক্ষণ হয়েছে. ` : ""}${getApiErrorMessage(error)}`,
      );
    }
  };

  return (
    <>
      <section className="mb-3 grid grid-cols-2 gap-2 xl:grid-cols-4">
        <AcademicMetric title="পরীক্ষা" value={bnNumber.format(exams.data?.pagination.total ?? 0)} detail={`${bnNumber.format(completedCount)}টি সম্পন্ন`} icon={CalendarDays} />
        <AcademicMetric title="আসন্ন পরীক্ষা" value={bnNumber.format(upcomingCount)} detail="আজ বা পরবর্তী তারিখের পরীক্ষা" icon={ClipboardList} tone="amber" />
        <AcademicMetric title="নথিভুক্ত ফলাফল" value={bnNumber.format(results.data?.pagination.total ?? 0)} detail="সকল বিষয়ভিত্তিক ফলাফল" icon={UsersRound} />
        <AcademicMetric title="গড় নম্বর" value={average === null ? "—" : `${bnNumber.format(Number(average.toFixed(1)))}%`} detail="নথিভুক্ত ফলাফলের শতকরা গড়" icon={Award} tone="blue" />
      </section>

      <Card className="mb-3 rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
        <CardContent className="space-y-3 p-3 sm:p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1">
              <Button variant={tab === "results" ? "default" : "outline"} size="sm" onClick={() => { setTab("results"); setSearch(""); }}>ফলাফল তালিকা</Button>
              <Button variant={tab === "exams" ? "default" : "outline"} size="sm" onClick={() => { setTab("exams"); setSearch(""); }}>পরীক্ষা ব্যবস্থাপনা</Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {tab === "results" && <>
                <Button variant="outline" size="sm" onClick={() => exportCsv("exam-results.csv", scoreReportHeaders, scoreReportRows)}><Download /> Export CSV</Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!scoreExam || !scoreClassId}
                  onClick={() => {
                    if (!scoreExam || !scoreClassId) return;
                    printReport(
                      "পরীক্ষার ফলাফল",
                      scoreReportHeaders,
                      scoreReportRows,
                      {
                        institutionName: madrasaContent.name,
                        summary: [
                          { label: "শ্রেণি", value: className(classMap.get(scoreClassId)) },
                          { label: "পরীক্ষা", value: scoreExam.name },
                          { label: "পরীক্ষার তারিখ", value: formatDate(scoreExam.examDate) },
                          { label: "মোট শিক্ষার্থী", value: bnNumber.format(scoreboardRows.length) },
                          { label: "মোট বিষয়", value: bnNumber.format(scoreSubjects.length) },
                        ],
                      },
                    );
                  }}
                >
                  <Printer /> রিপোর্ট প্রিন্ট
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!scoreClassId || scoreSubjects.length === 0}
                  onClick={() => printReport(
                    `${className(classMap.get(scoreClassId))} · মৌখিক / ভাইভা নম্বরপত্র`,
                    oralTemplateHeaders,
                    oralTemplateRows,
                  )}
                >
                  <Printer /> মৌখিক নম্বরপত্র
                </Button>
              </>}
              <Button size="sm" onClick={() => openForm(tab === "results" ? "result" : "exam")}><Plus /> {tab === "results" ? "নম্বর নথিভুক্ত" : "নতুন পরীক্ষা"}</Button>
            </div>
          </div>
          {tab === "results" && <div className="grid gap-2 sm:grid-cols-2">
            <Select
              value={scoreClassId}
              itemToStringLabel={(value) => className(classMap.get(value))}
              onValueChange={(value) => {
                setScoreClassId(value ?? "");
                setScoreExamId("");
                setResultPage(1);
              }}
            >
              <SelectTrigger aria-label="ফলাফলের ক্লাস নির্বাচন" className="h-9 bg-white text-xs">
                <SelectValue placeholder="ক্লাস নির্বাচন করুন" />
              </SelectTrigger>
              <SelectContent>
                {classRows.map((record) => (
                  <SelectItem key={record.id} value={record.id}>{className(record)}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={scoreExamId}
              itemToStringLabel={(value) => examMap.get(value)?.name ?? "পরীক্ষা নির্বাচন করুন"}
              onValueChange={(value) => {
                setScoreExamId(value ?? "");
                setResultPage(1);
              }}
              disabled={!scoreClassId}
            >
              <SelectTrigger aria-label="ফলাফলের পরীক্ষা নির্বাচন" className="h-9 bg-white text-xs">
                <SelectValue placeholder="পরীক্ষা নির্বাচন করুন" />
              </SelectTrigger>
              <SelectContent>
                {examRows.filter((exam) => exam.classId === scoreClassId).map((exam) => (
                  <SelectItem key={exam.id} value={exam.id}>
                    {exam.name} · {exam.academicYear}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>}
          <div className="relative max-w-lg">
            <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={search} onChange={(event) => { setSearch(event.target.value); setResultPage(1); setExamPage(1); }} placeholder={tab === "results" ? "শিক্ষার্থী বা রোল খুঁজুন" : "পরীক্ষা, ক্লাস বা শিক্ষাবর্ষ খুঁজুন"} aria-label="তথ্য খুঁজুন" className="h-9 bg-white pl-9 text-xs" />
          </div>
        </CardContent>
      </Card>

      {dataError && <div className="mb-3"><AcademicNotice error>{getApiErrorMessage(dataError)}</AcademicNotice></div>}
      {mutationError && <div className="mb-3"><AcademicNotice error>{getApiErrorMessage(mutationError)}</AcademicNotice></div>}

      <Card className="rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
        <CardContent className="space-y-3 p-3 sm:p-4">
          <div className="flex items-end justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold">{tab === "results" ? "পরীক্ষার ফলাফল" : "পরীক্ষার তালিকা"}</h2>
              <p className="text-[10px] text-muted-foreground">
                {tab === "results" && scoreExam ? `${scoreExam.name} · ` : ""}
                মোট {bnNumber.format(currentRows.length)}টি রেকর্ড
              </p>
            </div>
            {tab === "results" && <span className="text-[10px] text-muted-foreground">মেধাক্রম: ফলাফল ডেটার ভিত্তিতে</span>}
          </div>
          <div className="overflow-x-auto">
            <Table>
              {tab === "results" ? <>
                <TableHeader><TableRow>
                  <TableHead>মেধাক্রম</TableHead>
                  <TableHead>শিক্ষার্থী</TableHead>
                  {scoreSubjects.map((subject) => <TableHead key={subject.id}>{subject.name}</TableHead>)}
                  <TableHead>মোট নম্বর</TableHead>
                  <TableHead className="text-right">কার্যক্রম</TableHead>
                </TableRow></TableHeader>
                <TableBody>
                  {isLoading ? <TableRow><TableCell colSpan={scoreSubjects.length + 4} className="h-24 text-center text-xs text-muted-foreground">ফলাফলের তথ্য লোড হচ্ছে…</TableCell></TableRow> :
                    !scoreClassId || !scoreExamId ? <TableRow><TableCell colSpan={scoreSubjects.length + 4} className="h-24 text-center text-xs text-muted-foreground">ফলাফল দেখতে ক্লাস ও পরীক্ষা নির্বাচন করুন।</TableCell></TableRow> :
                    pageRows.length === 0 ? <TableRow><TableCell colSpan={scoreSubjects.length + 4} className="h-24 text-center text-xs text-muted-foreground">কোনো শিক্ষার্থী পাওয়া যায়নি।</TableCell></TableRow> :
                    (pageRows as ScoreboardEntry[]).map((entry) => {
                      const rank = scoreboardRows.findIndex((row) => row.student.id === entry.student.id) + 1;
                      return <TableRow key={entry.student.id}>
                        <TableCell className="text-xs font-semibold">{bnNumber.format(rank)}</TableCell>
                        <TableCell className="min-w-36">
                          <span className="block text-xs font-semibold">{entry.student.nameBn || entry.student.name}</span>
                          <span className="text-[10px] text-muted-foreground">রোল {entry.student.rollNumber} · {entry.student.studentId}</span>
                        </TableCell>
                        {scoreSubjects.map((subject) => {
                          const result = entry.subjectResults.get(subject.id);
                          return <TableCell key={subject.id} className="whitespace-nowrap text-xs">
                            {result ? `${bnNumber.format(Number(result.marksObtained))} / ${bnNumber.format(Number(result.totalMarks))}` : "—"}
                          </TableCell>;
                        })}
                        <TableCell className="text-xs font-bold">{bnNumber.format(entry.totalMarks)}</TableCell>
                        <TableCell className="text-right">
                          <Button variant="outline" size="sm" onClick={() => openScoreEntry(entry.student.id)}>নম্বর দিন</Button>
                        </TableCell>
                      </TableRow>;
                    })}
                </TableBody>
              </> : <>
                <TableHeader><TableRow><TableHead>পরীক্ষার নাম</TableHead><TableHead>ক্লাস</TableHead><TableHead>তারিখ</TableHead><TableHead>শিক্ষাবর্ষ</TableHead><TableHead>অবস্থা</TableHead><TableHead className="text-right">কার্যক্রম</TableHead></TableRow></TableHeader>
                <TableBody>
                  {isLoading ? <TableRow><TableCell colSpan={6} className="h-24 text-center text-xs text-muted-foreground">পরীক্ষার তথ্য লোড হচ্ছে…</TableCell></TableRow> :
                    pageRows.length === 0 ? <TableRow><TableCell colSpan={6} className="h-24 text-center text-xs text-muted-foreground">কোনো পরীক্ষা নেই।</TableCell></TableRow> :
                    (pageRows as Exam[]).map((exam) => {
                      const upcoming = exam.examDate.slice(0, 10) >= today;
                      return <TableRow key={exam.id}>
                        <TableCell className="text-xs font-semibold">{exam.name}</TableCell>
                        <TableCell className="text-xs">{className(classMap.get(exam.classId))}</TableCell>
                        <TableCell className="whitespace-nowrap text-xs">{formatDate(exam.examDate)}</TableCell>
                        <TableCell className="text-xs">{exam.academicYear}</TableCell>
                        <TableCell><span className={`rounded-full px-2 py-1 text-[10px] ${upcoming ? "bg-amber-100 text-amber-900" : "bg-emerald-100 text-emerald-900"}`}>{upcoming ? "আসন্ন" : "সম্পন্ন"}</span></TableCell>
                        <TableCell><AcademicRecordActions label="পরীক্ষা" onEdit={() => openForm("exam", exam)} onDelete={() => deleteExam.mutate(exam.id)} deleting={deleteExam.isPending} /></TableCell>
                      </TableRow>;
                    })}
                </TableBody>
              </>}
            </Table>
          </div>
          <AcademicPagination page={currentPage} pageCount={pageCount} onChange={(next) => tab === "results" ? setResultPage(next) : setExamPage(next)} disabled={isLoading} />
        </CardContent>
      </Card>

      <Card className="mt-3 rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
        <CardContent className="space-y-3 p-3 sm:p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold">পরীক্ষার বিষয়ভিত্তিক সময়সূচি</h2>
              <p className="text-[10px] text-muted-foreground">ক্লাস বাছুন, বিষয় যোগ বা বাদ দিন এবং তারিখ ও সময় সংরক্ষণ করুন।</p>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => exportCsv("exam-schedule.csv", ["পরীক্ষা", "ক্লাস", "বিষয়", "তারিখ", "শুরু", "শেষ"], visibleSchedules.map((row) => [
                  row.name,
                  className(classMap.get(row.classId)),
                  subjectRows.find((subject) => subject.id === row.subjectId)?.name ?? "বিষয় তথ্য নেই",
                  row.examDate.slice(0, 10),
                  row.startTime.slice(0, 5),
                  row.endTime.slice(0, 5),
                ]))}
              >
                <Download /> Export CSV
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => printReport("পরীক্ষার সময়সূচি", ["পরীক্ষা", "ক্লাস", "বিষয়", "তারিখ", "শুরু", "শেষ"], visibleSchedules.map((row) => [
                  row.name,
                  className(classMap.get(row.classId)),
                  subjectRows.find((subject) => subject.id === row.subjectId)?.name ?? "বিষয় তথ্য নেই",
                  row.examDate.slice(0, 10),
                  row.startTime.slice(0, 5),
                  row.endTime.slice(0, 5),
                ]))}
              >
                <Printer /> প্রিন্ট
              </Button>
            </div>
          </div>

          <Select
            value={scheduleClassId || "empty"}
            itemToStringLabel={(value) => value === "empty" ? "ক্লাস নির্বাচন করুন" : className(classMap.get(value))}
            onValueChange={(value) => chooseScheduleClass(value === "empty" ? "" : value ?? "")}
          >
            <SelectTrigger aria-label="পরীক্ষার সময়সূচির ক্লাস নির্বাচন" className="h-9 w-full bg-white text-xs sm:max-w-md">
              <SelectValue placeholder="ক্লাস নির্বাচন করুন" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="empty">ক্লাস নির্বাচন করুন</SelectItem>
              {classRows.map((record) => <SelectItem key={record.id} value={record.id}>{className(record)}</SelectItem>)}
            </SelectContent>
          </Select>

          {scheduleClassId && <form onSubmit={saveSchedules} className="space-y-3 rounded-md border p-3">
            <div className="grid gap-2 sm:grid-cols-2">
              <label className="space-y-1 text-xs">পরীক্ষার নাম
                <Input
                  list="existing-exam-schedules"
                  value={scheduleName}
                  onChange={(event) => {
                    const name = event.target.value;
                    setScheduleName(name);
                    const existing = scheduleRows.filter((record) =>
                      record.classId === scheduleClassId && record.name === name,
                    );
                    setScheduleEditingName(existing.length > 0);
                    if (existing.length > 0) {
                      setScheduleYear(existing[0].academicYear);
                      setScheduleDrafts(existing.map((record) => ({
                        key: `${record.subjectId}-${record.id}`,
                        subjectId: record.subjectId,
                        examDate: record.examDate.slice(0, 10),
                        startTime: record.startTime.slice(0, 5),
                        endTime: record.endTime.slice(0, 5),
                      })));
                    }
                  }}
                  required
                  className="bg-white"
                  placeholder="যেমন: অর্ধবার্ষিক পরীক্ষা"
                />
                <datalist id="existing-exam-schedules">
                  {[...new Set(scheduleRows.filter((record) => record.classId === scheduleClassId).map((record) => record.name))]
                    .map((name) => <option key={name} value={name} />)}
                </datalist>
              </label>
              <label className="space-y-1 text-xs">শিক্ষাবর্ষ
                <Input value={scheduleYear} onChange={(event) => setScheduleYear(event.target.value)} required className="bg-white" />
              </label>
            </div>
            {scheduleSubjects.length === 0 ? (
              <AcademicNotice>এই ক্লাসে কোনো বিষয় বরাদ্দ নেই। আগে শ্রেণি, বিষয় ও শিক্ষক বরাদ্দ করুন।</AcademicNotice>
            ) : <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold">বিষয় ও পরীক্ষার সময়</p>
                <Select
                  value="add"
                  itemToStringLabel={() => "বিষয় যোগ করুন"}
                  onValueChange={(value) => {
                    if (!value || value === "add") return;
                    setScheduleDrafts((rows) => [...rows, {
                      key: `${value}-${crypto.randomUUID()}`,
                      subjectId: value,
                      examDate: localDate(),
                      startTime: "09:00",
                      endTime: "10:00",
                    }]);
                  }}
                >
                  <SelectTrigger aria-label="সময়সূচিতে বিষয় যোগ করুন" className="h-8 bg-white text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="add">বিষয় যোগ করুন</SelectItem>
                    {scheduleSubjects.filter((subject) =>
                      !scheduleDrafts.some((row) => row.subjectId === subject.id),
                    ).map((subject) => (
                      <SelectItem key={subject.id} value={subject.id}>{subject.name} · {subject.code}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {scheduleDrafts.length === 0 ? (
                <p className="text-xs text-muted-foreground">সময় দিতে অন্তত একটি বিষয় যোগ করুন।</p>
              ) : scheduleDrafts.map((row) => (
                <div key={row.key} className="grid items-end gap-2 rounded-md bg-muted/40 p-2 sm:grid-cols-[minmax(120px,1fr)_minmax(130px,1fr)_110px_110px_auto]">
                  <span className="pb-2 text-xs font-medium">
                    {subjectRows.find((subject) => subject.id === row.subjectId)?.name ?? "বিষয়"}
                  </span>
                  <label className="space-y-1 text-[10px]">তারিখ
                    <Input type="date" value={row.examDate} onChange={(event) => setScheduleDrafts((rows) => rows.map((item) => item.key === row.key ? { ...item, examDate: event.target.value } : item))} required className="h-8 bg-white text-xs" />
                  </label>
                  <label className="space-y-1 text-[10px]">শুরু
                    <Input type="time" value={row.startTime} onChange={(event) => setScheduleDrafts((rows) => rows.map((item) => item.key === row.key ? { ...item, startTime: event.target.value } : item))} required className="h-8 bg-white text-xs" />
                  </label>
                  <label className="space-y-1 text-[10px]">শেষ
                    <Input type="time" value={row.endTime} onChange={(event) => setScheduleDrafts((rows) => rows.map((item) => item.key === row.key ? { ...item, endTime: event.target.value } : item))} required className="h-8 bg-white text-xs" />
                  </label>
                  <Button type="button" variant="ghost" size="icon" aria-label="বিষয় বাদ দিন" onClick={() => setScheduleDrafts((rows) => rows.filter((item) => item.key !== row.key))}>
                    <Trash2 />
                  </Button>
                </div>
              ))}
            </>}
            {(scheduleError || createSchedule.error || updateSchedule.error) && (
              <AcademicNotice error>
                {scheduleError || getApiErrorMessage(createSchedule.error ?? updateSchedule.error)}
              </AcademicNotice>
            )}
            {scheduleMessage && <AcademicNotice>{scheduleMessage}</AcademicNotice>}
            <div className="flex justify-end">
              <Button type="submit" disabled={scheduleDrafts.length === 0 || createSchedule.isPending || updateSchedule.isPending}>
                {createSchedule.isPending || updateSchedule.isPending ? "সংরক্ষণ হচ্ছে…" : "সময়সূচি সংরক্ষণ"}
              </Button>
            </div>
          </form>}

          {(deleteSchedule.error || schedules.error) && (
            <AcademicNotice error>{getApiErrorMessage(deleteSchedule.error ?? schedules.error)}</AcademicNotice>
          )}
          {visibleSchedules.length > 0 && <div className="overflow-x-auto">
            <Table>
              <TableHeader><TableRow><TableHead>পরীক্ষা</TableHead><TableHead>ক্লাস</TableHead><TableHead>বিষয়</TableHead><TableHead>তারিখ</TableHead><TableHead>সময়</TableHead><TableHead className="text-right">কার্যক্রম</TableHead></TableRow></TableHeader>
              <TableBody>{visibleSchedules.map((row) => (
                <TableRow key={row.id}>
                  <TableCell className="text-xs font-semibold">{row.name} · {row.academicYear}</TableCell>
                  <TableCell className="text-xs">{className(classMap.get(row.classId))}</TableCell>
                  <TableCell className="text-xs">{subjectRows.find((subject) => subject.id === row.subjectId)?.name ?? "বিষয় তথ্য নেই"}</TableCell>
                  <TableCell className="whitespace-nowrap text-xs">{formatDate(row.examDate)}</TableCell>
                  <TableCell className="whitespace-nowrap text-xs">{row.startTime.slice(0, 5)}–{row.endTime.slice(0, 5)}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" aria-label="সময়সূচি মুছুন" disabled={deleteSchedule.isPending} onClick={() => deleteSchedule.mutate(row.id)}><Trash2 /></Button>
                  </TableCell>
                </TableRow>
              ))}</TableBody>
            </Table>
          </div>}
        </CardContent>
      </Card>

      <Card className="mt-3 rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
        <CardContent className="grid gap-3 p-4 md:grid-cols-2">
          <div>
            <h2 className="flex items-center gap-2 text-sm font-bold"><BookOpenCheck className="size-4 text-primary" /> নম্বর ও গ্রেড নীতিমালা</h2>
            <p className="mt-2 text-xs leading-5 text-muted-foreground">শতকরা নম্বর স্বয়ংক্রিয়ভাবে হিসাব হয়। A+ ৮০%, A ৭০%, A− ৬০%, B ৫০%, C ৪০%, D ৩৩%, এর কমে F। নম্বর মোট নম্বর অতিক্রম করতে পারবে না।</p>
          </div>
          <div className="rounded-md bg-emerald-50 p-3 text-xs leading-5 text-emerald-900">
            <p className="font-semibold">ফলাফল নথিভুক্তি</p>
            <p>প্রথমে পরীক্ষা ও ক্লাস নির্বাচন করুন। এরপর ওই ক্লাসের শিক্ষার্থী এবং বিষয় বেছে প্রতিটি বিষয়ের ফল আলাদাভাবে সংরক্ষণ করুন। একই পরীক্ষা-শিক্ষার্থী-বিষয়ের ডুপ্লিকেট ফল ঠেকানো হয়।</p>
          </div>
        </CardContent>
      </Card>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent className="overflow-y-auto sm:max-w-lg">
          <SheetHeader>
            <SheetTitle>{editing ? `${formKind === "exam" ? "পরীক্ষা" : "ফলাফল"} সম্পাদনা` : formKind === "exam" ? "নতুন পরীক্ষা তৈরি" : "নম্বর নথিভুক্ত"}</SheetTitle>
            <SheetDescription>তথ্য পূরণ করে সংরক্ষণ করুন।</SheetDescription>
          </SheetHeader>
          <form key={`${formKind}-${editing ? "edit" : "new"}-${entryStudentId}`} onSubmit={submit} className="space-y-3 px-4 pb-5">
            {formKind === "exam" ? <>
              <label className="block space-y-1 text-xs">পরীক্ষার নাম<Input name="name" required defaultValue={editing?.kind === "exam" ? editing.record.name : ""} className="bg-white" /></label>
              <label className="block space-y-1 text-xs">ক্লাস<select name="classId" required defaultValue={editing?.kind === "exam" ? editing.record.classId : ""} className="h-9 w-full rounded-md border border-input bg-white px-2 text-xs"><option value="" disabled>ক্লাস নির্বাচন করুন</option>{classRows.map((item) => <option key={item.id} value={item.id}>{className(item)}</option>)}</select></label>
              <label className="block space-y-1 text-xs">পরীক্ষার তারিখ<Input name="examDate" type="date" required defaultValue={editing?.kind === "exam" ? editing.record.examDate.slice(0, 10) : localDate()} className="bg-white" /></label>
              <label className="block space-y-1 text-xs">শিক্ষাবর্ষ<Input name="academicYear" required defaultValue={editing?.kind === "exam" ? editing.record.academicYear : `${new Date().getFullYear()}-${new Date().getFullYear() + 1}`} className="bg-white" /></label>
            </> : <>
              <label className="block space-y-1 text-xs">পরীক্ষা<select name="examId" required value={selectedExamId} onChange={(event) => setSelectedExamId(event.target.value)} className="h-9 w-full rounded-md border border-input bg-white px-2 text-xs"><option value="" disabled>পরীক্ষা নির্বাচন করুন</option>{examRows.map((exam) => <option key={exam.id} value={exam.id}>{exam.name} · {className(classMap.get(exam.classId))}</option>)}</select></label>
              <label className="block space-y-1 text-xs">শিক্ষার্থী<select name="studentId" required defaultValue={editing?.kind === "result" ? editing.record.studentId : entryStudentId} className="h-9 w-full rounded-md border border-input bg-white px-2 text-xs"><option value="" disabled>শিক্ষার্থী নির্বাচন করুন</option>{eligibleStudents.map((student) => <option key={student.id} value={student.id}>{student.nameBn || student.name} · {student.studentId} · রোল {student.rollNumber}</option>)}</select></label>
              <label className="block space-y-1 text-xs">বিষয়<select name="subjectId" required defaultValue={editing?.kind === "result" ? editing.record.subjectId : ""} className="h-9 w-full rounded-md border border-input bg-white px-2 text-xs"><option value="" disabled>বিষয় নির্বাচন করুন</option>{eligibleSubjects.map((subject) => <option key={subject.id} value={subject.id}>{subject.name} · {subject.code}</option>)}</select></label>
              <div className="grid grid-cols-2 gap-2">
                <label className="block space-y-1 text-xs">প্রাপ্ত নম্বর<Input name="marksObtained" type="number" min="0" step="0.01" required defaultValue={editing?.kind === "result" ? editing.record.marksObtained : ""} className="bg-white" /></label>
                <label className="block space-y-1 text-xs">মোট নম্বর<Input name="totalMarks" type="number" min="0.01" step="0.01" required defaultValue={editing?.kind === "result" ? editing.record.totalMarks : "100"} className="bg-white" /></label>
              </div>
              <label className="block space-y-1 text-xs">মন্তব্য (ঐচ্ছিক)<textarea name="remarks" rows={3} defaultValue={editing?.kind === "result" ? editing.record.remarks ?? "" : ""} className="w-full rounded-md border border-input bg-white px-2 py-2 text-xs" /></label>
              {selectedExam && <p className="rounded-md bg-emerald-50 p-2 text-[10px] text-emerald-900">নির্বাচিত ক্লাস: {className(classMap.get(selectedExam.classId))} · {bnNumber.format(eligibleStudents.length)} জন শিক্ষার্থী</p>}
            </>}
            {formError && <AcademicNotice error>{formError}</AcademicNotice>}
            {mutationError && <AcademicNotice error>{getApiErrorMessage(mutationError)}</AcademicNotice>}
            {(formKind === "exam" && classRows.length === 0 || formKind === "result" && (examRows.length === 0 || studentRows.length === 0 || subjectRows.length === 0)) && <AcademicNotice error>প্রয়োজনীয় ক্লাস, পরীক্ষা, শিক্ষার্থী ও বিষয় আগে তৈরি করতে হবে।</AcademicNotice>}
            {isSaving && <AcademicNotice>তথ্য সংরক্ষণ হচ্ছে…</AcademicNotice>}
            <div className="flex justify-end gap-2 pt-2"><Button type="button" variant="outline" onClick={() => setOpen(false)}>বাতিল</Button><Button type="submit" disabled={isSaving || isLoading}>{editing ? "হালনাগাদ" : "সংরক্ষণ"}</Button></div>
          </form>
        </SheetContent>
      </Sheet>
    </>
  );
}
