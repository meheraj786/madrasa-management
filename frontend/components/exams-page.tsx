"use client";

import { useMemo, useState, type FormEvent } from "react";
import {
  Award,
  BookOpenCheck,
  CalendarDays,
  ClipboardList,
  Plus,
  Printer,
  Search,
  UsersRound,
} from "lucide-react";
import {
  classHooks,
  examHooks,
  examResultHooks,
  studentHooks,
  subjectHooks,
  classSubjectHooks,
  useAllClasses,
  useAllClassSubjects,
  useAllExamResults,
  useAllExams,
  useAllStudents,
  useAllSubjects,
} from "@/hooks/api-hooks";
import { getApiErrorMessage } from "@/server/api-client";
import {
  examCreateSchema,
  examResultCreateSchema,
  type ExamCreate,
  type ExamResultCreate,
} from "@/validators/exam";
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
type Student = {
  id: string;
  name: string;
  nameBn: string;
  studentId: string;
  classId: string;
  rollNumber: string;
};
type ClassRecord = { id: string; name: string; section?: string | null };
type Subject = { id: string; name: string; code: string };
type ClassSubject = { id: string; classId: string; subjectId: string };
type Editing =
  | { kind: "exam"; record: Exam }
  | { kind: "result"; record: ExamResult }
  | null;
type Tab = "results" | "exams";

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
  record ? `${record.name}${record.section ? ` · ${record.section}` : ""}` : "ক্লাস তথ্য নেই";

export function ExamsPage() {
  const [tab, setTab] = useState<Tab>("results");
  const [examPage, setExamPage] = useState(1);
  const [resultPage, setResultPage] = useState(1);
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [formKind, setFormKind] = useState<"exam" | "result">("result");
  const [editing, setEditing] = useState<Editing>(null);
  const [selectedExamId, setSelectedExamId] = useState("");
  const [formError, setFormError] = useState("");
  const pageSize = 10;

  const exams = useAllExams();
  const results = useAllExamResults();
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

  const examRows = (exams.data?.data ?? []) as Exam[];
  const resultRows = (results.data?.data ?? []) as ExamResult[];
  const studentRows = (students.data?.data ?? []) as Student[];
  const classRows = (classes.data?.data ?? []) as ClassRecord[];
  const subjectRows = (subjects.data?.data ?? []) as Subject[];
  const assignmentRows = (assignments.data?.data ?? []) as ClassSubject[];
  const examMap = useMemo(() => new Map(examRows.map((item) => [item.id, item])), [examRows]);
  const studentMap = useMemo(() => new Map(studentRows.map((item) => [item.id, item])), [studentRows]);
  const classMap = useMemo(() => new Map(classRows.map((item) => [item.id, item])), [classRows]);
  const subjectMap = useMemo(() => new Map(subjectRows.map((item) => [item.id, item])), [subjectRows]);

  const resultSearch = search.trim().toLocaleLowerCase();
  const filteredResults = resultRows.filter((result) => {
    const exam = examMap.get(result.examId);
    const student = studentMap.get(result.studentId);
    const subject = subjectMap.get(result.subjectId);
    return !resultSearch || [
      exam?.name ?? "",
      student?.name ?? "",
      student?.nameBn ?? "",
      student?.studentId ?? "",
      subject?.name ?? "",
      result.grade,
    ].join(" ").toLocaleLowerCase().includes(resultSearch);
  });
  const filteredExams = examRows.filter((exam) => {
    const classRecord = classMap.get(exam.classId);
    return !resultSearch || `${exam.name} ${exam.academicYear} ${className(classRecord)}`.toLocaleLowerCase().includes(resultSearch);
  });
  const currentRows = tab === "results" ? filteredResults : filteredExams;
  const currentPage = tab === "results" ? resultPage : examPage;
  const pageCount = Math.ceil(currentRows.length / pageSize);
  const pageRows = currentRows.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const today = localDate();
  const upcomingCount = examRows.filter((exam) => exam.examDate.slice(0, 10) >= today).length;
  const passedCount = examRows.filter((exam) => exam.examDate.slice(0, 10) < today).length;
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
  const isLoading = exams.isPending || results.isPending || students.isPending || classes.isPending || subjects.isPending || assignments.isPending;
  const dataError = exams.error ?? results.error ?? students.error ?? classes.error ?? subjects.error ?? assignments.error;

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

  return (
    <>
      <section className="mb-3 grid grid-cols-2 gap-2 xl:grid-cols-4">
        <AcademicMetric title="পরীক্ষা" value={bnNumber.format(exams.data?.pagination.total ?? 0)} detail="নথিভুক্ত পরীক্ষা" icon={CalendarDays} />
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
            <div className="flex gap-2">
              {tab === "results" && <Button variant="outline" size="sm" onClick={() => window.print()}><Printer /> রিপোর্ট প্রিন্ট</Button>}
              <Button size="sm" onClick={() => openForm(tab === "results" ? "result" : "exam")}><Plus /> {tab === "results" ? "নম্বর নথিভুক্ত" : "নতুন পরীক্ষা"}</Button>
            </div>
          </div>
          <div className="relative max-w-lg">
            <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={search} onChange={(event) => { setSearch(event.target.value); setResultPage(1); setExamPage(1); }} placeholder={tab === "results" ? "পরীক্ষা, শিক্ষার্থী বা বিষয় খুঁজুন" : "পরীক্ষা, ক্লাস বা শিক্ষাবর্ষ খুঁজুন"} aria-label="তথ্য খুঁজুন" className="h-9 bg-white pl-9 text-xs" />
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
              <p className="text-[10px] text-muted-foreground">মোট {bnNumber.format(currentRows.length)}টি রেকর্ড</p>
            </div>
            {tab === "results" && <span className="text-[10px] text-muted-foreground">মেধাক্রম: ফলাফল ডেটার ভিত্তিতে</span>}
          </div>
          <div className="overflow-x-auto">
            <Table>
              {tab === "results" ? <>
                <TableHeader><TableRow><TableHead>পরীক্ষা</TableHead><TableHead>শিক্ষার্থী</TableHead><TableHead>বিষয়</TableHead><TableHead>প্রাপ্ত / মোট</TableHead><TableHead>শতকরা</TableHead><TableHead>গ্রেড</TableHead><TableHead className="text-right">কার্যক্রম</TableHead></TableRow></TableHeader>
                <TableBody>
                  {isLoading ? <TableRow><TableCell colSpan={7} className="h-24 text-center text-xs text-muted-foreground">ফলাফলের তথ্য লোড হচ্ছে…</TableCell></TableRow> :
                    pageRows.length === 0 ? <TableRow><TableCell colSpan={7} className="h-24 text-center text-xs text-muted-foreground">কোনো ফলাফল পাওয়া যায়নি।</TableCell></TableRow> :
                    (pageRows as ExamResult[]).map((result) => {
                      const exam = examMap.get(result.examId);
                      const student = studentMap.get(result.studentId);
                      const subject = subjectMap.get(result.subjectId);
                      const percent = Number(result.marksObtained) / Number(result.totalMarks) * 100;
                      return <TableRow key={result.id}>
                        <TableCell className="min-w-36"><span className="block text-xs font-semibold">{exam?.name ?? "পরীক্ষা তথ্য নেই"}</span><span className="text-[10px] text-muted-foreground">{exam ? className(classMap.get(exam.classId)) : "—"}</span></TableCell>
                        <TableCell className="min-w-36"><span className="block text-xs font-semibold">{student?.nameBn ?? student?.name ?? "শিক্ষার্থী তথ্য নেই"}</span><span className="text-[10px] text-muted-foreground">{student?.studentId ?? result.studentId.slice(0, 8)}</span></TableCell>
                        <TableCell className="text-xs">{subject?.name ?? "বিষয় তথ্য নেই"}</TableCell>
                        <TableCell className="whitespace-nowrap text-xs font-semibold">{bnNumber.format(Number(result.marksObtained))} / {bnNumber.format(Number(result.totalMarks))}</TableCell>
                        <TableCell className="text-xs">{bnNumber.format(Number(percent.toFixed(1)))}%</TableCell>
                        <TableCell><span className={`rounded-full px-2 py-1 text-[10px] ${result.grade === "F" ? "bg-rose-100 text-rose-900" : "bg-emerald-100 text-emerald-900"}`}>{result.grade}</span></TableCell>
                        <TableCell><AcademicRecordActions label="ফলাফল" onEdit={() => openForm("result", result)} onDelete={() => deleteResult.mutate(result.id)} deleting={deleteResult.isPending} /></TableCell>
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
          <form key={`${formKind}-${editing ? "edit" : "new"}`} onSubmit={submit} className="space-y-3 px-4 pb-5">
            {formKind === "exam" ? <>
              <label className="block space-y-1 text-xs">পরীক্ষার নাম<Input name="name" required defaultValue={editing?.kind === "exam" ? editing.record.name : ""} className="bg-white" /></label>
              <label className="block space-y-1 text-xs">ক্লাস<select name="classId" required defaultValue={editing?.kind === "exam" ? editing.record.classId : ""} className="h-9 w-full rounded-md border border-input bg-white px-2 text-xs"><option value="" disabled>ক্লাস নির্বাচন করুন</option>{classRows.map((item) => <option key={item.id} value={item.id}>{className(item)}</option>)}</select></label>
              <label className="block space-y-1 text-xs">পরীক্ষার তারিখ<Input name="examDate" type="date" required defaultValue={editing?.kind === "exam" ? editing.record.examDate.slice(0, 10) : localDate()} className="bg-white" /></label>
              <label className="block space-y-1 text-xs">শিক্ষাবর্ষ<Input name="academicYear" required defaultValue={editing?.kind === "exam" ? editing.record.academicYear : `${new Date().getFullYear()}-${new Date().getFullYear() + 1}`} className="bg-white" /></label>
            </> : <>
              <label className="block space-y-1 text-xs">পরীক্ষা<select name="examId" required value={selectedExamId} onChange={(event) => setSelectedExamId(event.target.value)} className="h-9 w-full rounded-md border border-input bg-white px-2 text-xs"><option value="" disabled>পরীক্ষা নির্বাচন করুন</option>{examRows.map((exam) => <option key={exam.id} value={exam.id}>{exam.name} · {className(classMap.get(exam.classId))}</option>)}</select></label>
              <label className="block space-y-1 text-xs">শিক্ষার্থী<select name="studentId" required defaultValue={editing?.kind === "result" ? editing.record.studentId : ""} className="h-9 w-full rounded-md border border-input bg-white px-2 text-xs"><option value="" disabled>শিক্ষার্থী নির্বাচন করুন</option>{eligibleStudents.map((student) => <option key={student.id} value={student.id}>{student.nameBn || student.name} · {student.studentId} · রোল {student.rollNumber}</option>)}</select></label>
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
