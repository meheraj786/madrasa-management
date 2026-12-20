"use client";

import { useMemo, useState, type FormEvent } from "react";
import {
  HandCoins,
  Plus,
  ReceiptText,
  Search,
  UsersRound,
} from "lucide-react";
import {
  imdadMonthlyRecordHooks,
  useAddImdadStudent,
  useAllImdadMonthlyRecords,
  useAllStudents,
  useImdadRoster,
  useRemoveImdadStudent,
  useUpdateImdadStudent,
} from "@/hooks/api-hooks";
import { getApiErrorMessage } from "@/server/api-client";
import {
  imdadMonthlyRecordCreateSchema,
  imdadStudentCreateSchema,
  imdadStudentUpdateSchema,
  type ImdadMonthlyRecord,
  type ImdadRosterItem,
} from "@/validators/imdad";
import type { StudentCreate } from "@/validators/academic";
import {
  AcademicMetric,
  AcademicNotice,
  AcademicPagination,
  AcademicRecordActions,
  bnNumber,
  formatDate,
  localDate,
} from "@/components/academic-ui";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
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

const moneyFormat = new Intl.NumberFormat("bn-BD", {
  style: "currency",
  currency: "BDT",
  maximumFractionDigits: 2,
});
const monthFormat = new Intl.DateTimeFormat("bn-BD", {
  month: "long",
  year: "numeric",
});
const monthLabel = (month: string) =>
  monthFormat.format(new Date(`${month.slice(0, 7)}-01T00:00:00`));
const pageSize = 10;
type StudentListRecord = StudentCreate & {
  id: string;
  createdAt?: string;
  updatedAt?: string;
};
const emptyStudents: StudentListRecord[] = [];
const emptyRoster: ImdadRosterItem[] = [];
const emptyRecords: ImdadMonthlyRecord[] = [];

export function ImdadPage() {
  const [rosterOpen, setRosterOpen] = useState(false);
  const [rosterEditing, setRosterEditing] = useState<ImdadRosterItem | null>(
    null,
  );
  const [rosterStudentId, setRosterStudentId] = useState("");
  const [rosterStudentSearch, setRosterStudentSearch] = useState("");
  const [rosterBudget, setRosterBudget] = useState("");
  const [rosterFormError, setRosterFormError] = useState("");
  const [recordOpen, setRecordOpen] = useState(false);
  const [recordEditing, setRecordEditing] =
    useState<ImdadMonthlyRecord | null>(null);
  const [recordStudentId, setRecordStudentId] = useState("");
  const [recordMonth, setRecordMonth] = useState(localDate().slice(0, 7));
  const [recordBudget, setRecordBudget] = useState("");
  const [recordReceived, setRecordReceived] = useState("");
  const [recordReceivedDate, setRecordReceivedDate] = useState(localDate());
  const [extraCost, setExtraCost] = useState("0");
  const [extraCostNote, setExtraCostNote] = useState("");
  const [recordFormError, setRecordFormError] = useState("");
  const [period, setPeriod] = useState<"all" | "date" | "month" | "year">(
    "month",
  );
  const [periodValue, setPeriodValue] = useState(localDate().slice(0, 7));
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [rosterPage, setRosterPage] = useState(1);
  const pageSizeRoster = 8;

  const studentsQuery = useAllStudents();
  const rosterQuery = useImdadRoster();
  const recordsQuery = useAllImdadMonthlyRecords();
  const addStudent = useAddImdadStudent();
  const updateStudent = useUpdateImdadStudent();
  const removeStudent = useRemoveImdadStudent();
  const createRecord = imdadMonthlyRecordHooks.useCreate();
  const updateRecord = imdadMonthlyRecordHooks.useUpdate();
  const deleteRecord = imdadMonthlyRecordHooks.useDelete();

  const students = studentsQuery.data?.data ?? emptyStudents;
  const roster = rosterQuery.data ?? emptyRoster;
  const records = recordsQuery.data?.data ?? emptyRecords;
  const studentById = useMemo(
    () => new Map(students.map((student) => [student.id, student])),
    [students],
  );
  const rosterStudentIds = useMemo(
    () => new Set(roster.map((item) => item.studentId)),
    [roster],
  );
  const availableStudents = students.filter(
    (student) => student.isActive !== false && !rosterStudentIds.has(student.id),
  );
  const searchableStudents = availableStudents.filter((student) =>
    `${student.nameBn} ${student.name} ${student.studentId}`
      .toLocaleLowerCase()
      .includes(rosterStudentSearch.trim().toLocaleLowerCase()),
  );
  const rosterOptions =
    rosterStudentId &&
    !searchableStudents.some((student) => student.id === rosterStudentId)
      ? [
          ...searchableStudents,
          ...availableStudents.filter(
            (student) => student.id === rosterStudentId,
          ),
        ]
      : searchableStudents;
  const filteredRecords = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return records
      .filter((record) => {
        const student = studentById.get(record.studentId);
        const searchable =
          `${student?.studentId ?? ""} ${student?.name ?? ""} ${student?.nameBn ?? ""}`
            .toLocaleLowerCase();
        const searchMatches = !query || searchable.includes(query);
        const date = record.receivedDate.slice(0, 10);
        const month = record.month.slice(0, 7);
        const matchesPeriod =
          period === "all" ||
          (period === "date" && date === periodValue) ||
          (period === "month" && month === periodValue) ||
          (period === "year" && month.slice(0, 4) === periodValue);
        return searchMatches && matchesPeriod;
      })
      .sort((a, b) => b.receivedDate.localeCompare(a.receivedDate));
  }, [period, periodValue, records, search, studentById]);
  const recordPageCount = Math.ceil(filteredRecords.length / pageSize);
  const recordPageRows = filteredRecords.slice(
    (page - 1) * pageSize,
    page * pageSize,
  );
  const rosterPageCount = Math.ceil(roster.length / pageSizeRoster);
  const rosterPageRows = roster.slice(
    (rosterPage - 1) * pageSizeRoster,
    rosterPage * pageSizeRoster,
  );
  const totalBudget = filteredRecords.reduce(
    (total, record) => total + Number(record.budgetAmount),
    0,
  );
  const totalReceived = filteredRecords.reduce(
    (total, record) => total + Number(record.amountReceived),
    0,
  );
  const totalExtraCost = filteredRecords.reduce(
    (total, record) => total + Number(record.extraCostAmount),
    0,
  );
  const queryError =
    studentsQuery.error ?? rosterQuery.error ?? recordsQuery.error;
  const rosterMutationError =
    addStudent.error ?? updateStudent.error ?? removeStudent.error;
  const recordMutationError =
    createRecord.error ?? updateRecord.error ?? deleteRecord.error;

  const openRosterForm = (item?: ImdadRosterItem) => {
    setRosterEditing(item ?? null);
    setRosterStudentSearch("");
    setRosterStudentId(
      item?.studentId ?? availableStudents[0]?.id ?? "",
    );
    setRosterBudget(item ? String(item.monthlyBudget) : "");
    setRosterFormError("");
    setRosterOpen(true);
  };
  const submitRoster = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = rosterEditing
      ? imdadStudentUpdateSchema.safeParse({
          monthlyBudget: rosterBudget,
        })
      : imdadStudentCreateSchema.safeParse({
          studentId: rosterStudentId,
          monthlyBudget: rosterBudget,
        });
    if (!parsed.success) {
      setRosterFormError(
        parsed.error.issues[0]?.message ?? "ছাত্রের তথ্য যাচাই করুন।",
      );
      return;
    }

    if (rosterEditing) {
      updateStudent.mutate(
        {
          studentId: rosterEditing.studentId,
          monthlyBudget: parsed.data.monthlyBudget,
        },
        { onSuccess: () => setRosterOpen(false) },
      );
    } else {
      addStudent.mutate(
        {
          studentId: rosterStudentId,
          monthlyBudget: parsed.data.monthlyBudget,
        },
        {
        onSuccess: () => setRosterOpen(false),
        },
      );
    }
  };

  const openRecordForm = (record?: ImdadMonthlyRecord) => {
    const defaultStudentId = record?.studentId ?? roster[0]?.studentId ?? "";
    const selectedRoster = roster.find(
      (item) => item.studentId === defaultStudentId,
    );
    setRecordEditing(record ?? null);
    setRecordStudentId(defaultStudentId);
    setRecordMonth(
      record?.month.slice(0, 7) ?? localDate().slice(0, 7),
    );
    setRecordBudget(
      record
        ? String(record.budgetAmount)
        : selectedRoster
          ? String(selectedRoster.monthlyBudget)
          : "",
    );
    setRecordReceived(record ? String(record.amountReceived) : "");
    setRecordReceivedDate(record?.receivedDate.slice(0, 10) ?? localDate());
    setExtraCost(record ? String(record.extraCostAmount) : "0");
    setExtraCostNote(record?.extraCostNote ?? "");
    setRecordFormError("");
    setRecordOpen(true);
  };
  const submitRecord = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = imdadMonthlyRecordCreateSchema.safeParse({
      studentId: recordStudentId,
      month: recordMonth,
      budgetAmount: recordBudget,
      amountReceived: recordReceived,
      receivedDate: recordReceivedDate,
      extraCostAmount: extraCost,
      extraCostNote: extraCostNote.trim() || null,
    });
    if (!parsed.success) {
      setRecordFormError(
        parsed.error.issues[0]?.message ?? "মাসিক হিসাব যাচাই করুন।",
      );
      return;
    }
    if (recordEditing) {
      updateRecord.mutate(
        { id: recordEditing.id, data: parsed.data },
        { onSuccess: () => setRecordOpen(false) },
      );
    } else {
      createRecord.mutate(parsed.data, {
        onSuccess: () => setRecordOpen(false),
      });
    }
  };

  return (
    <>
      <section className="mb-3 grid grid-cols-2 gap-2 xl:grid-cols-4">
        <AcademicMetric
          title="ইমদাদী ছাত্র"
          value={bnNumber.format(roster.length)}
          detail="সক্রিয় রোস্টার"
          icon={UsersRound}
        />
        <AcademicMetric
          title="নির্ধারিত বাজেট"
          value={moneyFormat.format(totalBudget)}
          detail="নির্বাচিত সময়ের"
          icon={HandCoins}
          tone="blue"
        />
        <AcademicMetric
          title="প্রদত্ত ইমদাদ"
          value={moneyFormat.format(totalReceived)}
          detail={`${bnNumber.format(filteredRecords.length)}টি মাসিক রেকর্ড`}
          icon={ReceiptText}
        />
        <AcademicMetric
          title="অতিরিক্ত খরচ"
          value={moneyFormat.format(totalExtraCost)}
          detail="নির্বাচিত সময়ের"
          icon={ReceiptText}
          tone="amber"
        />
      </section>

      {queryError && (
        <div className="mb-3">
          <AcademicNotice error>{getApiErrorMessage(queryError)}</AcademicNotice>
        </div>
      )}
      {rosterMutationError && (
        <div className="mb-3">
          <AcademicNotice error>
            {getApiErrorMessage(rosterMutationError)}
          </AcademicNotice>
        </div>
      )}
      {recordMutationError && (
        <div className="mb-3">
          <AcademicNotice error>
            {getApiErrorMessage(recordMutationError)}
          </AcademicNotice>
        </div>
      )}

      <Card className="mb-3 rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
        <CardHeader className="flex-row flex-wrap items-center justify-between gap-2 px-4 py-3">
          <div>
            <CardTitle className="text-sm">ইমদাদী তলাবার তালিকা</CardTitle>
            <p className="mt-1 text-[10px] text-muted-foreground">
              মাসিক বাজেট পরিবর্তন করলে ছাত্রের ভর্তি-তথ্যও হালনাগাদ হবে।
            </p>
          </div>
          <Button
            permissionAction="create"
            size="sm"
            className="h-8 text-xs"
            onClick={() => openRosterForm()}
            disabled={studentsQuery.isPending || availableStudents.length === 0}
          >
            <Plus /> ছাত্র যোগ করুন
          </Button>
        </CardHeader>
        <CardContent className="space-y-3 px-3 pb-3 sm:px-4">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ছাত্র</TableHead>
                  <TableHead>মাসিক বাজেট</TableHead>
                  <TableHead>তথ্যসূত্র</TableHead>
                  <TableHead className="text-right">কার্যক্রম</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rosterQuery.isPending ? (
                  <TableRow>
                    <TableCell colSpan={4} className="h-20 text-center text-xs text-muted-foreground">
                      তালিকা লোড হচ্ছে…
                    </TableCell>
                  </TableRow>
                ) : rosterPageRows.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="h-20 text-center text-xs text-muted-foreground">
                      কোনো ইমদাদী ছাত্র যোগ করা হয়নি।
                    </TableCell>
                  </TableRow>
                ) : (
                  rosterPageRows.map((item) => (
                    <TableRow key={item.studentId}>
                      <TableCell>
                        <span className="block text-xs font-semibold">{item.student.nameBn}</span>
                        <span className="text-[10px] text-muted-foreground">
                          {item.student.name} · {item.student.studentId}
                        </span>
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-xs">
                        {moneyFormat.format(item.monthlyBudget)}
                      </TableCell>
                      <TableCell>
                        <span className={`rounded-full px-2 py-1 text-[10px] ${
                          item.isLegacy
                            ? "bg-amber-100 text-amber-900"
                            : "bg-emerald-100 text-emerald-900"
                        }`}>
                          {item.isLegacy ? "পুরোনো ভর্তি-তথ্য" : "ইমদাদ রোস্টার"}
                        </span>
                      </TableCell>
                      <TableCell>
                        <AcademicRecordActions
                          label="ইমদাদী ছাত্র"
                          onEdit={() => openRosterForm(item)}
                          onDelete={() => removeStudent.mutate(item.studentId)}
                          deleting={removeStudent.isPending}
                        />
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
          <AcademicPagination
            page={rosterPage}
            pageCount={rosterPageCount}
            onChange={setRosterPage}
            disabled={rosterQuery.isPending}
          />
        </CardContent>
      </Card>

      <Card className="rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
        <CardContent className="flex flex-wrap items-center gap-2 p-3 sm:p-4">
          <label className="relative">
            <span className="sr-only">ছাত্র খুঁজুন</span>
            <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="ছাত্রের নাম বা আইডি"
              className="h-9 bg-white pl-9 text-xs"
            />
          </label>
          <select
            aria-label="সময় অনুযায়ী ফিল্টার"
            value={period}
            onChange={(event) => {
              const nextPeriod = event.target.value as typeof period;
              setPeriod(nextPeriod);
              setPeriodValue(
                nextPeriod === "month"
                  ? localDate().slice(0, 7)
                  : nextPeriod === "year"
                    ? localDate().slice(0, 4)
                    : "",
              );
              setPage(1);
            }}
            className="h-9 rounded-md border border-input bg-white px-2 text-xs"
          >
            <option value="all">সব সময়</option>
            <option value="date">তারিখ</option>
            <option value="month">মাস</option>
            <option value="year">বছর</option>
          </select>
          {period !== "all" && (
            <Input
              type={
                period === "date"
                  ? "date"
                  : period === "month"
                    ? "month"
                    : "number"
              }
              min={period === "year" ? "1900" : undefined}
              max={period === "year" ? "2200" : undefined}
              value={periodValue}
              onChange={(event) => {
                setPeriodValue(event.target.value);
                setPage(1);
              }}
              aria-label="ফিল্টারের সময়সীমা"
              className="h-9 w-40 bg-white text-xs"
            />
          )}
          <Button permissionAction="create" className="h-9 text-xs" onClick={() => openRecordForm()}>
            <Plus /> মাসিক হিসাব যোগ করুন
          </Button>
        </CardContent>
      </Card>

      <Card className="mt-3 rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
        <CardContent className="space-y-3 p-3 sm:p-4">
          <div className="flex items-end justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold">মাসিক ইমদাদ ও খরচ</h2>
              <p className="text-[10px] text-muted-foreground">
                নির্ধারিত বাজেট, প্রকৃত প্রাপ্তি ও অতিরিক্ত ব্যয়ের হিসাব
              </p>
            </div>
            <span className="text-[10px] text-muted-foreground">
              {bnNumber.format(filteredRecords.length)}টি রেকর্ড
            </span>
          </div>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ছাত্র</TableHead>
                  <TableHead>মাস</TableHead>
                  <TableHead>বাজেট</TableHead>
                  <TableHead>প্রাপ্ত ইমদাদ</TableHead>
                  <TableHead>প্রদানের তারিখ</TableHead>
                  <TableHead>অতিরিক্ত খরচ</TableHead>
                  <TableHead className="text-right">কার্যক্রম</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recordsQuery.isPending ? (
                  <TableRow>
                    <TableCell colSpan={7} className="h-24 text-center text-xs text-muted-foreground">
                      মাসিক হিসাব লোড হচ্ছে…
                    </TableCell>
                  </TableRow>
                ) : recordPageRows.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="h-24 text-center text-xs text-muted-foreground">
                      এই সময়সীমায় কোনো হিসাব পাওয়া যায়নি।
                    </TableCell>
                  </TableRow>
                ) : (
                  recordPageRows.map((record) => {
                    const student = studentById.get(record.studentId);
                    return (
                      <TableRow key={record.id}>
                        <TableCell>
                          <span className="block text-xs font-semibold">
                            {student?.nameBn ?? "শিক্ষার্থী পাওয়া যায়নি"}
                          </span>
                          <span className="text-[10px] text-muted-foreground">
                            {student?.studentId ?? record.studentId}
                          </span>
                        </TableCell>
                        <TableCell className="whitespace-nowrap text-xs">
                          {monthLabel(record.month)}
                        </TableCell>
                        <TableCell className="whitespace-nowrap text-xs">
                          {moneyFormat.format(Number(record.budgetAmount))}
                        </TableCell>
                        <TableCell className="whitespace-nowrap text-xs font-semibold">
                          {moneyFormat.format(Number(record.amountReceived))}
                        </TableCell>
                        <TableCell className="whitespace-nowrap text-xs">
                          {formatDate(record.receivedDate)}
                        </TableCell>
                        <TableCell className="min-w-32 text-xs">
                          {moneyFormat.format(Number(record.extraCostAmount))}
                          {record.extraCostNote && (
                            <span className="mt-1 block max-w-48 text-[10px] text-muted-foreground">
                              {record.extraCostNote}
                            </span>
                          )}
                        </TableCell>
                        <TableCell>
                          <AcademicRecordActions
                            label="মাসিক ইমদাদ হিসাব"
                            onEdit={() => openRecordForm(record)}
                            onDelete={() => deleteRecord.mutate(record.id)}
                            deleting={deleteRecord.isPending}
                          />
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
          <AcademicPagination
            page={page}
            pageCount={recordPageCount}
            onChange={setPage}
            disabled={recordsQuery.isPending}
          />
        </CardContent>
      </Card>

      <Sheet open={rosterOpen} onOpenChange={setRosterOpen}>
        <SheetContent className="overflow-y-auto sm:max-w-lg">
          <SheetHeader>
            <SheetTitle>
              {rosterEditing ? "মাসিক বাজেট সম্পাদনা" : "ইমদাদী ছাত্র যোগ"}
            </SheetTitle>
            <SheetDescription>
              রোস্টারে যোগ করলে ছাত্রের ইমদাদ গ্রহণের তথ্যও sync হবে।
            </SheetDescription>
          </SheetHeader>
          <form
            key={rosterEditing?.studentId ?? "new-roster"}
            onSubmit={submitRoster}
            className="space-y-3 px-4 pb-5"
          >
            <label className="block space-y-1 text-xs">
              শিক্ষার্থী
              {!rosterEditing && (
                <Input
                  value={rosterStudentSearch}
                  onChange={(event) => setRosterStudentSearch(event.target.value)}
                  placeholder="নাম বা আইডি দিয়ে খুঁজুন"
                  aria-label="ইমদাদী ছাত্র খুঁজুন"
                  className="bg-white"
                />
              )}
              <select
                value={rosterStudentId}
                onChange={(event) => setRosterStudentId(event.target.value)}
                disabled={Boolean(rosterEditing)}
                required
                className="h-9 w-full rounded-md border border-input bg-white px-2 text-xs disabled:opacity-70"
              >
                {rosterEditing ? (
                  <option value={rosterEditing.studentId}>
                    {rosterEditing.student.nameBn} · {rosterEditing.student.studentId}
                  </option>
                ) : rosterOptions.length ? (
                  rosterOptions.map((student) => (
                    <option key={student.id} value={student.id}>
                      {student.nameBn} · {student.studentId}
                    </option>
                  ))
                ) : (
                  <option value="">কোনো ছাত্র পাওয়া যায়নি</option>
                )}
              </select>
            </label>
            <label className="block space-y-1 text-xs">
              মাসিক নির্ধারিত বাজেট
              <Input
                type="number"
                min="0"
                step="0.01"
                required
                value={rosterBudget}
                onChange={(event) => setRosterBudget(event.target.value)}
                className="bg-white"
              />
            </label>
            {rosterFormError && <AcademicNotice error>{rosterFormError}</AcademicNotice>}
            {rosterMutationError && (
              <AcademicNotice error>
                {getApiErrorMessage(rosterMutationError)}
              </AcademicNotice>
            )}
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setRosterOpen(false)}>
                বাতিল
              </Button>
              <Button
                permissionAction={rosterEditing ? "update" : "create"}
                type="submit"
                disabled={addStudent.isPending || updateStudent.isPending}
              >
                {rosterEditing ? "হালনাগাদ" : "রোস্টারে যোগ"}
              </Button>
            </div>
          </form>
        </SheetContent>
      </Sheet>

      <Sheet open={recordOpen} onOpenChange={setRecordOpen}>
        <SheetContent className="overflow-y-auto sm:max-w-lg">
          <SheetHeader>
            <SheetTitle>
              {recordEditing ? "মাসিক হিসাব সম্পাদনা" : "মাসিক হিসাব যোগ"}
            </SheetTitle>
            <SheetDescription>
              নির্বাচিত মাসের বাজেট, প্রদত্ত ইমদাদ ও অতিরিক্ত খরচ লিখুন।
            </SheetDescription>
          </SheetHeader>
          <form
            key={recordEditing?.id ?? "new-record"}
            onSubmit={submitRecord}
            className="space-y-3 px-4 pb-5"
          >
            <label className="block space-y-1 text-xs">
              শিক্ষার্থী
              <select
                value={recordStudentId}
                onChange={(event) => {
                  const studentId = event.target.value;
                  setRecordStudentId(studentId);
                  const selectedRoster = roster.find(
                    (item) => item.studentId === studentId,
                  );
                  setRecordBudget(
                    selectedRoster
                      ? String(selectedRoster.monthlyBudget)
                      : "0",
                  );
                }}
                disabled={Boolean(recordEditing)}
                required
                className="h-9 w-full rounded-md border border-input bg-white px-2 text-xs disabled:opacity-70"
              >
                {roster.length ? (
                  roster.map((item) => (
                    <option key={item.studentId} value={item.studentId}>
                      {item.student.nameBn} · {item.student.studentId}
                    </option>
                  ))
                ) : (
                  <option value="">আগে ইমদাদী ছাত্র যোগ করুন</option>
                )}
              </select>
            </label>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block space-y-1 text-xs">
                মাস
                <Input
                  type="month"
                  required
                  value={recordMonth}
                  disabled={Boolean(recordEditing)}
                  onChange={(event) => setRecordMonth(event.target.value)}
                  className="bg-white"
                />
              </label>
              <label className="block space-y-1 text-xs">
                প্রদানের তারিখ
                <Input
                  type="date"
                  required
                  value={recordReceivedDate}
                  onChange={(event) => setRecordReceivedDate(event.target.value)}
                  className="bg-white"
                />
              </label>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block space-y-1 text-xs">
                এই মাসের বাজেট
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  required
                  value={recordBudget}
                  onChange={(event) => setRecordBudget(event.target.value)}
                  className="bg-white"
                />
              </label>
              <label className="block space-y-1 text-xs">
                প্রকৃত প্রাপ্ত ইমদাদ
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  required
                  value={recordReceived}
                  onChange={(event) => setRecordReceived(event.target.value)}
                  className="bg-white"
                />
              </label>
            </div>
            <label className="block space-y-1 text-xs">
              অতিরিক্ত খরচ
              <Input
                type="number"
                min="0"
                step="0.01"
                value={extraCost}
                onChange={(event) => setExtraCost(event.target.value)}
                className="bg-white"
              />
            </label>
            <label className="block space-y-1 text-xs">
              অতিরিক্ত খরচের নোট (ঐচ্ছিক)
              <Textarea
                value={extraCostNote}
                onChange={(event) => setExtraCostNote(event.target.value)}
                className="bg-white"
              />
            </label>
            {recordFormError && <AcademicNotice error>{recordFormError}</AcademicNotice>}
            {recordMutationError && (
              <AcademicNotice error>
                {getApiErrorMessage(recordMutationError)}
              </AcademicNotice>
            )}
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setRecordOpen(false)}>
                বাতিল
              </Button>
              <Button
                permissionAction={recordEditing ? "update" : "create"}
                type="submit"
                disabled={createRecord.isPending || updateRecord.isPending}
              >
                {recordEditing ? "হালনাগাদ" : "হিসাব সংরক্ষণ"}
              </Button>
            </div>
          </form>
        </SheetContent>
      </Sheet>
    </>
  );
}
