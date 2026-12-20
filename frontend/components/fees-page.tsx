"use client";

import { useMemo, useState, type FormEvent } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Banknote,
  CreditCard,
  Download,
  Plus,
  Printer,
  Search,
  UsersRound,
} from "lucide-react";
import {
  useAllClasses,
  useAllExams,
  useAllFeePayments,
  useAllFeeStructures,
  useAllStudents,
  useAllStudentFees,
  useCollectFee,
  studentHooks,
  feePaymentHooks,
  studentFeeHooks,
} from "@/hooks/api-hooks";
import { MonthFilter } from "@/components/month-filter";
import { formatClassLabel } from "@/components/academic-ui";
import { getApiErrorMessage } from "@/server/api-client";
import {
  exportCsv,
  matchesDatePeriod,
  printReceipt,
  printReport,
} from "@/lib/report-export";
import {
  feeCollectionCreateSchema,
  feePaymentCreateSchema,
  studentFeeCreateSchema,
  type FeePaymentCreate,
  type FeeStructureCreate,
  type StudentFeeCreate,
} from "@/validators/finance";
import type { ExamCreate } from "@/validators/exam";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import {
  EmptyFinanceRows,
  FinanceMetric,
  FinanceNotice,
  FinanceTableFrame,
  formatTaka,
  localDate,
  localDateTime,
  RecordActions,
} from "@/components/finance-ui";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

type FeeStructure = FeeStructureCreate & { id: string };
type StudentFee = StudentFeeCreate & { id: string; createdAt?: string };
type FeePayment = FeePaymentCreate & { id: string; paidAt: string };
type Exam = ExamCreate & { id: string };
type Student = {
  id: string;
  name: string;
  nameBn: string;
  studentId: string;
  rollNumber: string | null;
  classId: string | null;
};
type ClassRecord = {
  id: string;
  name: string;
  section?: string | null;
  shift: "morning" | "day" | "evening" | "night";
  academicYear: string;
};
type Tab = "payments" | "dues";
type CollectionMode = "new" | "existing";
type FeeRecordEdit =
  | { kind: "payment"; record: FeePayment }
  | { kind: "fee"; record: StudentFee };
type FeeRecordDelete = { kind: "payment" | "fee"; id: string };

const emptyDueRows: StudentFee[] = [];
const emptyStructureRows: FeeStructure[] = [];
const emptyExamRows: Exam[] = [];
const emptyStudentRows: Student[] = [];
const emptyClassRows: ClassRecord[] = [];
const emptyPaymentRows: FeePayment[] = [];

const classLabel = formatClassLabel;

const feeTypes: Record<FeeStructureCreate["feeType"], string> = {
  admission: "ভর্তি ফি",
  monthly: "মাসিক ফি",
  hostel: "হোস্টেল ফি",
  exam: "পরীক্ষার ফি",
  other: "অন্যান্য",
};
const feeStatuses: Record<StudentFeeCreate["status"], string> = {
  pending: "বকেয়া",
  partial: "আংশিক",
  paid: "পরিশোধিত",
  overdue: "মেয়াদোত্তীর্ণ",
};
const methods = [
  ["cash", "নগদ"],
  ["bkash", "বিকাশ"],
  ["nagad", "নগদ (Nagad)"],
  ["bank", "ব্যাংক"],
] as const;
const methodLabels: Record<string, string> = Object.fromEntries(methods);

function PageControls({
  page,
  pageCount,
  onChange,
  disabled,
}: {
  page: number;
  pageCount: number;
  onChange: (page: number) => void;
  disabled?: boolean;
}) {
  return (
    <div className="flex items-center justify-between border-t border-emerald-900/10 pt-3">
      <p className="text-[10px] text-muted-foreground">
        পৃষ্ঠা {page.toLocaleString("bn-BD")} /{" "}
        {Math.max(pageCount, 1).toLocaleString("bn-BD")}
      </p>
      <div className="flex gap-2">
        <Button
          variant="outline"
          size="sm"
          disabled={page <= 1 || disabled}
          onClick={() => onChange(page - 1)}
        >
          <ArrowLeft /> আগের
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={page >= pageCount || disabled}
          onClick={() => onChange(page + 1)}
        >
          পরের <ArrowRight />
        </Button>
      </div>
    </div>
  );
}

export function FeesPage() {
  const [tab, setTab] = useState<Tab>("payments");
  const [paymentsPage, setPaymentsPage] = useState(1);
  const [duesPage, setDuesPage] = useState(1);
  const [search, setSearch] = useState("");
  const [period, setPeriod] = useState<
    "all" | "date" | "month" | "year" | "range"
  >("all");
  const [periodValue, setPeriodValue] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [dueFilter, setDueFilter] = useState<
    "all" | "outstanding" | "overdue" | "paid"
  >("all");
  const [open, setOpen] = useState(false);
  const [formError, setFormError] = useState("");
  const [editingRecord, setEditingRecord] = useState<FeeRecordEdit | null>(null);
  const [deletingRecord, setDeletingRecord] = useState<FeeRecordDelete | null>(
    null,
  );
  const [collectionMode, setCollectionMode] = useState<CollectionMode>("new");
  const [selectedClassId, setSelectedClassId] = useState("");
  const [selectedStudentId, setSelectedStudentId] = useState("");
  const [selectedFeeId, setSelectedFeeId] = useState("");
  const [feeType, setFeeType] = useState<FeeStructureCreate["feeType"]>("monthly");
  const [feeAmount, setFeeAmount] = useState("");
  const [paidAmount, setPaidAmount] = useState("0");

  const payments = useAllFeePayments();
  const dues = useAllStudentFees();
  const structures = useAllFeeStructures();
  const students = useAllStudents();
  const classStudentsQuery = studentHooks.useList(
    { page: 1, limit: 100, classId: selectedClassId || undefined },
    Boolean(selectedClassId),
  );
  const classes = useAllClasses();
  const exams = useAllExams();
  const collectFee = useCollectFee();
  const updatePayment = feePaymentHooks.useUpdate();
  const deletePayment = feePaymentHooks.useDelete();
  const updateStudentFee = studentFeeHooks.useUpdate();
  const deleteStudentFee = studentFeeHooks.useDelete();

  const paymentRows = (payments.data?.data ?? emptyPaymentRows) as FeePayment[];
  const dueRows = (dues.data?.data ?? emptyDueRows) as StudentFee[];
  const structureRows = (structures.data?.data ?? emptyStructureRows) as FeeStructure[];
  const studentRows = (students.data?.data ?? emptyStudentRows) as Student[];
  const classRows = (classes.data?.data ?? emptyClassRows) as ClassRecord[];
  const examRows = (exams.data?.data ?? emptyExamRows) as Exam[];
  const studentMap = useMemo(
    () => new Map(studentRows.map((student) => [student.id, student])),
    [studentRows],
  );
  const classMap = useMemo(
    () => new Map(classRows.map((record) => [record.id, record])),
    [classRows],
  );
  const structureMap = useMemo(
    () => new Map(structureRows.map((record) => [record.id, record])),
    [structureRows],
  );
  const examMap = useMemo(
    () => new Map(examRows.map((exam) => [exam.id, exam])),
    [examRows],
  );
  const paymentsByFee = useMemo(() => {
    const sums = new Map<string, number>();
    for (const payment of paymentRows) {
      sums.set(
        payment.studentFeeId,
        (sums.get(payment.studentFeeId) ?? 0) + Number(payment.amount),
      );
    }
    return sums;
  }, [paymentRows]);
  const feeTypeFor = (fee: StudentFee) =>
    fee.feeType ??
    (fee.feeStructureId
      ? structureMap.get(fee.feeStructureId)?.feeType
      : undefined);
  const feeDetailFor = (fee: StudentFee) => {
    const feeType = feeTypeFor(fee);
    if (
      (feeType === "monthly" || feeType === "hostel") &&
      fee.feeMonth
    ) {
      return ` · ${fee.feeMonth}`;
    }
    if (feeType === "exam" && fee.examId) {
      return ` · ${examMap.get(fee.examId)?.name ?? "পরীক্ষা"}`;
    }
    return "";
  };
  const balanceFor = (fee: StudentFee) => {
    const paid = paymentsByFee.get(fee.id) ?? 0;
    if (fee.status === "paid" && paid === 0) return 0;
    return Math.max(0, Number(fee.amount) - paid);
  };
  const statusFor = (fee: StudentFee) => {
    const balance = balanceFor(fee);
    if (balance <= 0) return "paid";
    if ((paymentsByFee.get(fee.id) ?? 0) > 0) return "partial";
    return fee.status === "overdue" ? "overdue" : "pending";
  };

  const paymentTotal = paymentRows.reduce(
    (sum, record) => sum + Number(record.amount),
    0,
  );
  const outstandingTotal = dueRows.reduce(
    (sum, record) => sum + balanceFor(record),
    0,
  );
  const listError =
    payments.error ??
    dues.error ??
    structures.error ??
    students.error ??
    classes.error ??
    exams.error;
  const mutationError =
    collectFee.error ??
    updatePayment.error ??
    deletePayment.error ??
    updateStudentFee.error ??
    deleteStudentFee.error;
  const currentPage = tab === "payments" ? paymentsPage : duesPage;
  const setCurrentPage = tab === "payments" ? setPaymentsPage : setDuesPage;
  const normalizedSearch = search.trim().toLocaleLowerCase();
  const matchesSelectedPeriod = (value: string | undefined) => {
    if (period !== "range") {
      return matchesDatePeriod(value, period, periodValue);
    }
    if (!value || !fromDate || !toDate || fromDate > toDate) return false;
    const date = value.slice(0, 10);
    return date >= fromDate && date <= toDate;
  };
  const filteredPaymentRows = paymentRows.filter((row) => {
    const fee = dueRows.find((candidate) => candidate.id === row.studentFeeId);
    const student = fee ? studentMap.get(fee.studentId) : undefined;
    const category = fee ? feeTypeFor(fee) : undefined;
    const detail = fee ? feeDetailFor(fee) : "";
    return (
      (!normalizedSearch ||
        `${student?.name ?? ""} ${student?.nameBn ?? ""} ${student?.studentId ?? ""} ${row.transactionId ?? ""} ${category ? feeTypes[category] : ""} ${detail}`
          .toLocaleLowerCase()
          .includes(normalizedSearch)) &&
      matchesSelectedPeriod(row.paidAt)
    );
  });
  const filteredDueRows = dueRows.filter((row) => {
    const student = studentMap.get(row.studentId);
    const category = feeTypeFor(row);
    return (
      (!normalizedSearch ||
        `${student?.name ?? ""} ${student?.nameBn ?? ""} ${student?.studentId ?? ""} ${category ? feeTypes[category] : ""} ${feeDetailFor(row)}`
          .toLocaleLowerCase()
          .includes(normalizedSearch)) &&
      matchesSelectedPeriod(row.dueDate) &&
      (dueFilter === "all" ||
        (dueFilter === "paid" && balanceFor(row) <= 0) ||
        (dueFilter === "outstanding" && balanceFor(row) > 0) ||
        (dueFilter === "overdue" &&
          balanceFor(row) > 0 &&
          row.dueDate.slice(0, 10) < localDate()))
    );
  });
  const currentTotalRows =
    tab === "payments" ? filteredPaymentRows.length : filteredDueRows.length;
  const currentPageCount = Math.ceil(currentTotalRows / 20);
  const visiblePaymentRows = filteredPaymentRows.slice(
    (paymentsPage - 1) * 20,
    paymentsPage * 20,
  );
  const visibleDueRows = filteredDueRows.slice(
    (duesPage - 1) * 20,
    duesPage * 20,
  );
  const reportHeaders =
    tab === "payments"
      ? ["তারিখ", "শিক্ষার্থী", "ফি-এর ধরন", "ফি-এর বিবরণ", "মাধ্যম", "পরিমাণ", "লেনদেন আইডি"]
      : ["শিক্ষার্থী", "ক্লাস", "ফি-এর ধরন", "ফি-এর বিবরণ", "শেষ তারিখ", "ধার্য", "জমা", "বকেয়া", "অবস্থা"];
  const reportRows =
    tab === "payments"
      ? filteredPaymentRows.map((row) => {
          const fee = dueRows.find((candidate) => candidate.id === row.studentFeeId);
          const student = fee ? studentMap.get(fee.studentId) : undefined;
          const category = fee ? feeTypeFor(fee) : undefined;
          return [
            row.paidAt.slice(0, 10),
            student?.nameBn ?? student?.name ?? "শিক্ষার্থী তথ্য নেই",
            category ? feeTypes[category] : "—",
            fee ? feeDetailFor(fee).replace(/^ · /, "") : "—",
            methodLabels[row.paymentMethod] ?? row.paymentMethod,
            formatTaka(Number(row.amount)),
            row.transactionId ?? "—",
          ];
        })
      : filteredDueRows.map((row) => {
          const student = studentMap.get(row.studentId);
          const category = feeTypeFor(row);
          const paid = paymentsByFee.get(row.id) ?? 0;
          return [
            student?.nameBn ?? student?.name ?? "শিক্ষার্থী তথ্য নেই",
            classLabel(classMap.get(student?.classId ?? "")),
            category ? feeTypes[category] : "—",
            feeDetailFor(row).replace(/^ · /, "") || "—",
            row.dueDate.slice(0, 10),
            formatTaka(Number(row.amount)),
            formatTaka(paid),
            formatTaka(balanceFor(row)),
            feeStatuses[statusFor(row)],
          ];
        });
  const selectedStudentDues = dueRows.filter(
    (fee) =>
      fee.studentId === selectedStudentId &&
      balanceFor(fee) > 0,
  );
  const selectedFee = selectedStudentDues.find(
    (fee) => fee.id === selectedFeeId,
  );
  const classStudents = (classStudentsQuery.data?.data ??
    emptyStudentRows) as Student[];
  const selectedStudent = classStudents.find(
    (student) => student.id === selectedStudentId,
  );
  const classExams = examRows.filter(
    (exam) => exam.classId === selectedClassId && !exam.isCancelled,
  );
  const feePaidInFull =
    Number(feeAmount) > 0 && Number(paidAmount) >= Number(feeAmount);

  const openForm = (mode: CollectionMode = "new", fee?: StudentFee) => {
    const student = fee ? studentMap.get(fee.studentId) : undefined;
    setCollectionMode(mode);
    setSelectedClassId(student?.classId ?? "");
    setSelectedStudentId(fee?.studentId ?? "");
    setSelectedFeeId(fee?.id ?? "");
    setFeeType("monthly");
    setFeeAmount("");
    setPaidAmount("0");
    setFormError("");
    setOpen(true);
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const paidAt = String(data.get("paidAt") ?? "");
    const common = {
      classId: selectedClassId,
      studentId: selectedStudentId,
      paymentMethod: String(data.get("paymentMethod") ?? "") || undefined,
      transactionId: String(data.get("transactionId") ?? "").trim() || null,
      paidAt: paidAt ? new Date(paidAt).toISOString() : undefined,
      remarks: String(data.get("remarks") ?? "").trim() || null,
    };
    const input =
      collectionMode === "existing"
        ? {
            mode: "existing" as const,
            ...common,
            studentFeeId: selectedFeeId,
            paidAmount: data.get("paidAmount"),
          }
        : {
            mode: "new" as const,
            ...common,
            feeType: data.get("feeType"),
            feeMonth: String(data.get("feeMonth") ?? "") || null,
            examId: String(data.get("examId") ?? "") || null,
            amount: data.get("amount"),
            paidAmount: data.get("paidAmount"),
            dueDate: String(data.get("dueDate") ?? "") || undefined,
          };
    const result = feeCollectionCreateSchema.safeParse(input);
    if (!result.success) {
      setFormError(result.error.issues[0]?.message ?? "তথ্য যাচাই করুন।");
      return;
    }
    setFormError("");
    collectFee.mutate(result.data, {
      onSuccess: () => setOpen(false),
    });
  };

  const submitRecordEdit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editingRecord) return;
    const data = new FormData(event.currentTarget);
    if (editingRecord.kind === "payment") {
      const paidAt = String(data.get("paidAt") ?? "");
      const result = feePaymentCreateSchema.safeParse({
        studentFeeId: editingRecord.record.studentFeeId,
        amount: data.get("amount"),
        paymentMethod: data.get("paymentMethod"),
        transactionId: String(data.get("transactionId") ?? "").trim() || null,
        paidAt: paidAt ? new Date(paidAt).toISOString() : undefined,
        remarks: String(data.get("remarks") ?? "").trim() || null,
      });
      if (!result.success) {
        setFormError(result.error.issues[0]?.message ?? "তথ্য যাচাই করুন।");
        return;
      }
      setFormError("");
      updatePayment.mutate(
        { id: editingRecord.record.id, data: result.data },
        { onSuccess: () => setEditingRecord(null) },
      );
      return;
    }

    const dueDate = String(data.get("dueDate") ?? "");
    const amount = Number(data.get("amount"));
    const paid = paymentsByFee.get(editingRecord.record.id) ?? 0;
    const status =
      paid >= amount
        ? "paid"
        : paid > 0
          ? "partial"
          : dueDate < localDate()
            ? "overdue"
            : "pending";
    const result = studentFeeCreateSchema.safeParse({
      studentId: editingRecord.record.studentId,
      amount: data.get("amount"),
      dueDate,
      status,
    });
    if (!result.success) {
      setFormError(result.error.issues[0]?.message ?? "তথ্য যাচাই করুন।");
      return;
    }
    setFormError("");
    updateStudentFee.mutate(
      { id: editingRecord.record.id, data: result.data },
      { onSuccess: () => setEditingRecord(null) },
    );
  };

  return (
    <>
      <section className="mb-3 grid grid-cols-2 gap-2 xl:grid-cols-3">
        <FinanceMetric
          title="সংগৃহীত পেমেন্ট"
          value={formatTaka(paymentTotal)}
          detail="মোট নথিভুক্ত জমা"
          icon={Banknote}
        />
        <FinanceMetric
          title="বকেয়া ফি"
          value={formatTaka(outstandingTotal)}
          detail="আংশিক ও অপরিশোধিত ফি"
          icon={CreditCard}
          tone="amber"
        />
        <FinanceMetric
          title="শিক্ষার্থী ফি"
          value={(dues.data?.pagination.total ?? 0).toLocaleString("bn-BD")}
          detail="মোট ফি রেকর্ড"
          icon={UsersRound}
        />
      </section>

      <Card className="mb-3 rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
        <CardContent className="space-y-3 p-3 sm:p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex gap-1">
              {([
                { key: "payments", label: "পেমেন্ট" },
                { key: "dues", label: "ফি / বকেয়া" },
                { key: "outstanding", label: "শুধু বকেয়া" },
              ] as const).map(({ key, label }) => (
                <Button
                  key={key}
                  variant={
                    key === "payments"
                      ? tab === "payments"
                        ? "default"
                        : "outline"
                      : key === "dues"
                        ? tab === "dues" && dueFilter !== "outstanding"
                          ? "default"
                          : "outline"
                        : tab === "dues" && dueFilter === "outstanding"
                          ? "default"
                          : "outline"
                  }
                  size="sm"
                  onClick={() => {
                    if (key === "payments") {
                      setTab("payments");
                    } else {
                      setTab("dues");
                      setDueFilter(key === "outstanding" ? "outstanding" : "all");
                    }
                    setSearch("");
                    setPaymentsPage(1);
                    setDuesPage(1);
                  }}
                >
                  {label}
                </Button>
              ))}
            </div>
            <Button permissionAction="create" size="sm" onClick={() => openForm()}>
              <Plus /> ফি / বকেয়া আদায়
            </Button>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-56 max-w-lg flex-1">
              <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPaymentsPage(1);
                  setDuesPage(1);
                }}
                placeholder="রেকর্ড খুঁজুন"
                className="h-9 bg-white pl-9 text-xs"
                aria-label="ফি রেকর্ড খুঁজুন"
              />
            </div>
            <Select
              value={period}
              onValueChange={(value) => {
                setPeriod((value ?? "all") as typeof period);
                setPeriodValue("");
                setPaymentsPage(1);
                setDuesPage(1);
              }}
            >
              <SelectTrigger className="h-9 w-36 bg-white text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">সব সময়</SelectItem>
                <SelectItem value="date">তারিখ অনুযায়ী</SelectItem>
                <SelectItem value="month">মাস অনুযায়ী</SelectItem>
                <SelectItem value="year">বছর অনুযায়ী</SelectItem>
                <SelectItem value="range">তারিখের সীমা</SelectItem>
              </SelectContent>
            </Select>
            {period === "month" ? (
              <MonthFilter
                value={periodValue}
                onChange={(value) => {
                  setPeriodValue(value);
                  setPaymentsPage(1);
                  setDuesPage(1);
                }}
                ariaLabel={tab === "payments" ? "পেমেন্টের মাস" : "ফি পরিশোধের মাস"}
              />
            ) : period === "range" ? (
              <div className="flex flex-wrap items-center gap-2">
                <Input
                  type="date"
                  value={fromDate}
                  max={toDate || undefined}
                  onChange={(event) => {
                    setFromDate(event.target.value);
                    setPaymentsPage(1);
                    setDuesPage(1);
                  }}
                  aria-label="শুরুর তারিখ"
                  className="h-9 w-40 bg-white text-xs"
                />
                <span className="text-xs text-muted-foreground">থেকে</span>
                <Input
                  type="date"
                  value={toDate}
                  min={fromDate || undefined}
                  onChange={(event) => {
                    setToDate(event.target.value);
                    setPaymentsPage(1);
                    setDuesPage(1);
                  }}
                  aria-label="শেষ তারিখ"
                  className="h-9 w-40 bg-white text-xs"
                />
              </div>
            ) : period !== "all" ? (
              <Input
                type={period === "year" ? "number" : "date"}
                min={period === "year" ? "1900" : undefined}
                max={period === "year" ? "2200" : undefined}
                value={periodValue}
                onChange={(event) => {
                  setPeriodValue(event.target.value);
                  setPaymentsPage(1);
                  setDuesPage(1);
                }}
                aria-label={
                  period === "date"
                    ? tab === "payments"
                      ? "পেমেন্টের তারিখ"
                      : "ফি পরিশোধের শেষ তারিখ"
                    : "পেমেন্টের বছর"
                }
                className="h-9 w-40 bg-white text-xs"
              />
            ) : null}
            {tab === "dues" && (
              <Select
                value={dueFilter}
                onValueChange={(value) => {
                  setDueFilter((value ?? "all") as typeof dueFilter);
                  setDuesPage(1);
                }}
              >
                <SelectTrigger className="h-9 w-36 bg-white text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">সব ফি</SelectItem>
                  <SelectItem value="outstanding">শুধু বকেয়া</SelectItem>
                  <SelectItem value="overdue">মেয়াদোত্তীর্ণ</SelectItem>
                  <SelectItem value="paid">পরিশোধিত</SelectItem>
                </SelectContent>
              </Select>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={() => exportCsv("fees.csv", reportHeaders, reportRows)}
            >
              <Download /> Export CSV
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                printReport(
                  tab === "payments" ? "পেমেন্টের হিসাব" : "ফি ও বকেয়া",
                  reportHeaders,
                  reportRows,
                )
              }
            >
              <Printer /> প্রিন্ট
            </Button>
          </div>
        </CardContent>
      </Card>

      {listError && (
        <div className="mb-3">
          <FinanceNotice error message={getApiErrorMessage(listError)} />
        </div>
      )}
      {mutationError && (
        <div className="mb-3">
          <FinanceNotice error message={getApiErrorMessage(mutationError)} />
        </div>
      )}

      <FinanceTableFrame
        title={tab === "payments" ? "পেমেন্টের হিসাব" : "শিক্ষার্থী ফি ও বকেয়া"}
        description={
          tab === "payments"
            ? "শিক্ষার্থীর জমা, ফি-এর ধরন ও পরিশোধের মাধ্যম"
            : "ধার্য, জমা ও অবশিষ্ট বকেয়ার অবস্থা"
        }
        count={currentTotalRows}
      >
        <div className="overflow-x-auto">
          <Table>
            {tab === "payments" ? (
              <>
                <TableHeader>
                  <TableRow>
                    <TableHead>তারিখ</TableHead>
                    <TableHead>শিক্ষার্থী</TableHead>
                    <TableHead>ফি-এর ধরন</TableHead>
                    <TableHead>মাধ্যম</TableHead>
                    <TableHead className="text-right">পরিমাণ</TableHead>
                    <TableHead>লেনদেন আইডি</TableHead>
                    <TableHead className="text-right">রশিদ</TableHead>
                    <TableHead className="text-right">অ্যাকশন</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {payments.isPending ? (
                    <TableRow>
                      <TableCell colSpan={8}>
                        <EmptyFinanceRows>পেমেন্ট লোড হচ্ছে…</EmptyFinanceRows>
                      </TableCell>
                    </TableRow>
                  ) : visiblePaymentRows.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8}>
                        <EmptyFinanceRows>কোনো পেমেন্ট পাওয়া যায়নি।</EmptyFinanceRows>
                      </TableCell>
                    </TableRow>
                  ) : (
                    visiblePaymentRows.map((row) => {
                      const fee = dueRows.find(
                        (candidate) => candidate.id === row.studentFeeId,
                      );
                      const student = fee
                        ? studentMap.get(fee.studentId)
                        : undefined;
                      const category = fee ? feeTypeFor(fee) : undefined;
                      return (
                        <TableRow key={row.id}>
                          <TableCell className="whitespace-nowrap text-xs">
                            {new Intl.DateTimeFormat("bn-BD", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            }).format(new Date(row.paidAt))}
                          </TableCell>
                          <TableCell className="min-w-36">
                            <span className="block text-xs font-semibold">
                              {student?.nameBn ??
                                student?.name ??
                                "শিক্ষার্থী তথ্য নেই"}
                            </span>
                            <span className="text-[10px] text-muted-foreground">
                              {student?.studentId ?? row.studentFeeId.slice(0, 8)}
                            </span>
                          </TableCell>
                          <TableCell className="text-xs">
                            {category ? feeTypes[category] : "—"}
                            {fee ? feeDetailFor(fee) : ""}
                          </TableCell>
                          <TableCell className="text-xs">
                            {methodLabels[row.paymentMethod] ?? row.paymentMethod}
                          </TableCell>
                          <TableCell className="whitespace-nowrap text-right text-xs font-bold">
                            {formatTaka(Number(row.amount))}
                          </TableCell>
                          <TableCell className="text-xs">
                            {row.transactionId || "—"}
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              permissionAction="create"
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                const paidAt = new Date(row.paidAt);
                                const category = fee
                                  ? feeTypeFor(fee)
                                  : undefined;
                                printReceipt({
                                  title: "ফি আদায়ের রশিদ",
                                  receiptNumber: row.id.slice(0, 8).toUpperCase(),
                                  receivedAt: new Intl.DateTimeFormat("bn-BD", {
                                    dateStyle: "long",
                                    timeStyle: "short",
                                  }).format(paidAt),
                                  payerLabel: "শিক্ষার্থী",
                                  payerName:
                                    student?.nameBn ??
                                    student?.name ??
                                    "শিক্ষার্থী তথ্য নেই",
                                  payerContact: student?.studentId,
                                  details: [
                                    {
                                      label: "ক্লাস",
                                      value: classLabel(
                                        classMap.get(student?.classId ?? ""),
                                      ),
                                    },
                                    {
                                      label: "ফি ক্যাটাগরি",
                                      value: category
                                        ? feeTypes[category]
                                        : "—",
                                    },
                                    {
                                      label: "ফি-এর বিবরণ",
                                      value: fee
                                        ? feeDetailFor(fee).replace(/^ · /, "") ||
                                          "—"
                                        : "—",
                                    },
                                    {
                                      label: "মোট ধার্য",
                                      value: fee
                                        ? formatTaka(Number(fee.amount))
                                        : "—",
                                    },
                                    {
                                      label: "এ পর্যন্ত বকেয়া",
                                      value: fee
                                        ? formatTaka(balanceFor(fee))
                                        : "—",
                                    },
                                  ],
                                  amount: formatTaka(Number(row.amount)),
                                  paymentMethod:
                                    methodLabels[row.paymentMethod] ??
                                    row.paymentMethod,
                                  transactionId: row.transactionId,
                                  remarks: row.remarks,
                                });
                              }}
                            >
                              <Printer /> রশিদ
                            </Button>
                          </TableCell>
                          <TableCell>
                            <RecordActions
                              title="পেমেন্ট"
                              onEdit={() => {
                                setFormError("");
                                setEditingRecord({ kind: "payment", record: row });
                              }}
                              onDelete={() =>
                                setDeletingRecord({ kind: "payment", id: row.id })
                              }
                              deleteOpen={
                                deletingRecord?.kind === "payment" &&
                                deletingRecord.id === row.id
                              }
                              onDeleteOpenChange={(value) =>
                                !value && setDeletingRecord(null)
                              }
                              deleting={deletePayment.isPending}
                              onConfirmDelete={() =>
                                deletePayment.mutate(row.id, {
                                  onSuccess: () => setDeletingRecord(null),
                                })
                              }
                            />
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </>
            ) : (
              <>
                <TableHeader>
                  <TableRow>
                    <TableHead>শিক্ষার্থী</TableHead>
                    <TableHead>ক্লাস</TableHead>
                    <TableHead>ফি-এর ধরন</TableHead>
                    <TableHead>শেষ তারিখ</TableHead>
                    <TableHead className="text-right">ধার্য</TableHead>
                    <TableHead className="text-right">জমা</TableHead>
                    <TableHead className="text-right">বকেয়া</TableHead>
                    <TableHead>অবস্থা</TableHead>
                    <TableHead className="text-right">অ্যাকশন</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {dues.isPending ? (
                    <TableRow>
                      <TableCell colSpan={9}>
                        <EmptyFinanceRows>ফি লোড হচ্ছে…</EmptyFinanceRows>
                      </TableCell>
                    </TableRow>
                  ) : visibleDueRows.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={9}>
                        <EmptyFinanceRows>কোনো ফি রেকর্ড পাওয়া যায়নি।</EmptyFinanceRows>
                      </TableCell>
                    </TableRow>
                  ) : (
                    visibleDueRows.map((row) => {
                      const student = studentMap.get(row.studentId);
                      const category = feeTypeFor(row);
                      const paid = paymentsByFee.get(row.id) ?? 0;
                      const balance = balanceFor(row);
                      const status = statusFor(row);
                      return (
                        <TableRow key={row.id}>
                          <TableCell className="min-w-36">
                            <span className="block text-xs font-semibold">
                              {student?.nameBn ??
                                student?.name ??
                                "শিক্ষার্থী তথ্য নেই"}
                            </span>
                            <span className="text-[10px] text-muted-foreground">
                              {student?.studentId ?? row.studentId.slice(0, 8)}
                            </span>
                          </TableCell>
                          <TableCell className="text-xs">
                            {classLabel(classMap.get(student?.classId ?? ""))}
                          </TableCell>
                          <TableCell className="text-xs">
                            {category ? feeTypes[category] : "—"}
                            {feeDetailFor(row)}
                          </TableCell>
                          <TableCell className="whitespace-nowrap text-xs">
                            {new Intl.DateTimeFormat("bn-BD", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            }).format(
                              new Date(`${row.dueDate.slice(0, 10)}T00:00:00`),
                            )}
                          </TableCell>
                          <TableCell className="whitespace-nowrap text-right text-xs font-bold">
                            {formatTaka(Number(row.amount))}
                          </TableCell>
                          <TableCell className="whitespace-nowrap text-right text-xs">
                            {formatTaka(paid)}
                          </TableCell>
                          <TableCell className="whitespace-nowrap text-right text-xs font-bold">
                            {formatTaka(balance)}
                          </TableCell>
                          <TableCell>
                            <span
                              className={`rounded-full px-2 py-1 text-[10px] ${
                                status === "paid"
                                  ? "bg-emerald-100 text-emerald-900"
                                  : status === "overdue"
                                    ? "bg-rose-100 text-rose-900"
                                    : "bg-amber-100 text-amber-900"
                              }`}
                            >
                              {feeStatuses[status]}
                            </span>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-1">
                              {balance > 0 && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => openForm("existing", row)}
                                >
                                  বকেয়া আদায়
                                </Button>
                              )}
                              <RecordActions
                                title="ফি"
                                onEdit={() => {
                                  setFormError("");
                                  setEditingRecord({ kind: "fee", record: row });
                                }}
                                onDelete={() =>
                                  setDeletingRecord({ kind: "fee", id: row.id })
                                }
                                deleteOpen={
                                  deletingRecord?.kind === "fee" &&
                                  deletingRecord.id === row.id
                                }
                                onDeleteOpenChange={(value) =>
                                  !value && setDeletingRecord(null)
                                }
                                deleting={deleteStudentFee.isPending}
                                onConfirmDelete={() =>
                                  deleteStudentFee.mutate(row.id, {
                                    onSuccess: () => setDeletingRecord(null),
                                  })
                                }
                              />
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </>
            )}
          </Table>
        </div>
        <PageControls
          page={currentPage}
          pageCount={currentPageCount}
          onChange={setCurrentPage}
          disabled={payments.isPending || dues.isPending}
        />
      </FinanceTableFrame>

      <Sheet
        open={Boolean(editingRecord)}
        onOpenChange={(value) => {
          if (!value) {
            setEditingRecord(null);
            setFormError("");
          }
        }}
      >
        <SheetContent className="overflow-y-auto sm:max-w-lg">
          <SheetHeader>
            <SheetTitle>
              {editingRecord?.kind === "payment"
                ? "পেমেন্ট সম্পাদনা"
                : "ফি সম্পাদনা"}
            </SheetTitle>
            <SheetDescription>
              নথিভুক্ত পেমেন্ট বা ফি-এর তথ্য হালনাগাদ করুন।
            </SheetDescription>
          </SheetHeader>
          {editingRecord && (
            <form
              key={`${editingRecord.kind}-${editingRecord.record.id}`}
              onSubmit={submitRecordEdit}
              className="space-y-3 px-4 pb-5"
            >
              {editingRecord.kind === "payment" ? (
                <>
                  <label className="block space-y-1 text-xs">
                    জমার পরিমাণ (টাকা)
                    <Input
                      name="amount"
                      type="number"
                      min="0.01"
                      step="0.01"
                      required
                      defaultValue={editingRecord.record.amount}
                      className="bg-white"
                    />
                  </label>
                  <label className="block space-y-1 text-xs">
                    জমার তারিখ ও সময়
                    <Input
                      name="paidAt"
                      type="datetime-local"
                      required
                      defaultValue={localDateTime(editingRecord.record.paidAt)}
                      className="bg-white"
                    />
                  </label>
                  <label className="block space-y-1 text-xs">
                    পরিশোধের মাধ্যম
                    <select
                      name="paymentMethod"
                      required
                      defaultValue={editingRecord.record.paymentMethod}
                      className="h-9 w-full rounded-md border border-input bg-white px-2 text-xs"
                    >
                      {methods.map(([key, label]) => (
                        <option key={key} value={key}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="block space-y-1 text-xs">
                    লেনদেন আইডি
                    <Input
                      name="transactionId"
                      defaultValue={editingRecord.record.transactionId ?? ""}
                      className="bg-white"
                    />
                  </label>
                  <label className="block space-y-1 text-xs">
                    মন্তব্য
                    <textarea
                      name="remarks"
                      rows={3}
                      defaultValue={editingRecord.record.remarks ?? ""}
                      className="w-full rounded-md border border-input bg-white px-2 py-2 text-xs"
                    />
                  </label>
                </>
              ) : (
                <>
                  <label className="block space-y-1 text-xs">
                    মোট ধার্য ফি (টাকা)
                    <Input
                      name="amount"
                      type="number"
                      min={Math.max(
                        0.01,
                        paymentsByFee.get(editingRecord.record.id) ?? 0,
                      )}
                      step="0.01"
                      required
                      defaultValue={editingRecord.record.amount}
                      className="bg-white"
                    />
                  </label>
                  <label className="block space-y-1 text-xs">
                    ফি জমার শেষ তারিখ
                    <Input
                      name="dueDate"
                      type="date"
                      required
                      defaultValue={editingRecord.record.dueDate.slice(0, 10)}
                      className="bg-white"
                    />
                  </label>
                </>
              )}
              {formError && <FinanceNotice error message={formError} />}
              {(updatePayment.error ?? updateStudentFee.error) && (
                <FinanceNotice
                  error
                  message={getApiErrorMessage(
                    updatePayment.error ?? updateStudentFee.error,
                  )}
                />
              )}
              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEditingRecord(null)}
                >
                  বাতিল
                </Button>
                <Button
                  permissionAction="update"
                  type="submit"
                  disabled={
                    updatePayment.isPending || updateStudentFee.isPending
                  }
                >
                  {updatePayment.isPending || updateStudentFee.isPending
                    ? "হালনাগাদ হচ্ছে…"
                    : "হালনাগাদ"}
                </Button>
              </div>
            </form>
          )}
        </SheetContent>
      </Sheet>

      <Dialog
        open={open}
        onOpenChange={(value) => {
          setOpen(value);
          if (!value) setFormError("");
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>ফি / বকেয়া আদায়</DialogTitle>
            <DialogDescription>
              নতুন ফি নথিভুক্ত করুন অথবা আগের বকেয়ার টাকা জমা নিন।
            </DialogDescription>
          </DialogHeader>
          <form
            key={`${collectionMode}-${selectedFeeId}`}
            onSubmit={submit}
            className="space-y-3 px-4 pb-5"
          >
            <label className="block space-y-1 text-xs">
              ক্লাস
              <Select
                value={selectedClassId || "empty"}
                itemToStringLabel={(value) => {
                  if (value === "empty") return "ক্লাস নির্বাচন করুন";
                  const record = classRows.find((item) => item.id === value);
                  return record ? classLabel(record) : "ক্লাস তথ্য নেই";
                }}
                onValueChange={(value) => {
                  setSelectedClassId(value === "empty" ? "" : (value ?? ""));
                  setSelectedStudentId("");
                  setSelectedFeeId("");
                  setCollectionMode("new");
                }}
              >
                <SelectTrigger className="h-9 w-full rounded-md bg-white text-xs">
                  <SelectValue>
                    {selectedClassId
                      ? classLabel(classRows.find((item) => item.id === selectedClassId))
                      : "ক্লাস নির্বাচন করুন"}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="empty">ক্লাস নির্বাচন করুন</SelectItem>
                  {classRows.map((record) => (
                    <SelectItem key={record.id} value={record.id}>
                      {classLabel(record)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </label>
            <label className="block space-y-1 text-xs">
              শিক্ষার্থী
              <Select
                value={selectedStudentId || "empty"}
                disabled={!selectedClassId}
                itemToStringLabel={(value) => {
                  if (value === "empty") return "শিক্ষার্থী নির্বাচন করুন";
                  const student = classStudents.find(
                    (item) => item.id === value,
                  );
                  return student
                    ? `${student.nameBn || student.name} · ${student.studentId}`
                    : "শিক্ষার্থী তথ্য নেই";
                }}
                onValueChange={(value) => {
                  setSelectedStudentId(value === "empty" ? "" : (value ?? ""));
                  setSelectedFeeId("");
                  setCollectionMode("new");
                }}
              >
                <SelectTrigger className="h-9 w-full rounded-md bg-white text-xs">
                  <SelectValue>
                    {selectedStudentId
                      ? selectedStudent
                        ? `${selectedStudent.nameBn || selectedStudent.name} · ${selectedStudent.studentId}`
                        : "শিক্ষার্থী নির্বাচন করুন"
                      : "শিক্ষার্থী নির্বাচন করুন"}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="empty">
                    শিক্ষার্থী নির্বাচন করুন
                  </SelectItem>
                  {classStudents.map((student) => (
                    <SelectItem key={student.id} value={student.id}>
                      {student.nameBn || student.name} · {student.studentId}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </label>

            {selectedStudentDues.length > 0 && (
              <div className="space-y-2 rounded-md border border-amber-200 bg-amber-50 p-3">
                <p className="text-xs font-semibold text-amber-950">
                  এই শিক্ষার্থীর আগের বকেয়া / আংশিক ফি
                </p>
                {selectedStudentDues.map((fee) => {
                  const category = feeTypeFor(fee);
                  return (
                    <div
                      key={fee.id}
                      className="flex items-center justify-between gap-2 rounded bg-white p-2"
                    >
                      <div className="min-w-0 text-[11px]">
                        <p className="font-medium">
                          {category ? feeTypes[category] : "ফি"}
                          {feeDetailFor(fee)}
                        </p>
                        <p className="text-muted-foreground">
                          {feeStatuses[statusFor(fee)]} · বকেয়া{" "}
                          {formatTaka(balanceFor(fee))}
                        </p>
                      </div>
                      <Button
                        type="button"
                        size="sm"
                        variant={
                          collectionMode === "existing" && selectedFeeId === fee.id
                            ? "default"
                            : "outline"
                        }
                        onClick={() => {
                          setCollectionMode("existing");
                          setSelectedFeeId(fee.id);
                          setFormError("");
                        }}
                      >
                        জমা নিন
                      </Button>
                    </div>
                  );
                })}
              </div>
            )}

            {collectionMode === "existing" ? (
              <>
                {selectedFee ? (
                  <FinanceNotice
                    message={`${feeTypes[feeTypeFor(selectedFee) ?? "other"]}${feeDetailFor(selectedFee)} · বর্তমান বকেয়া ${formatTaka(balanceFor(selectedFee))}`}
                  />
                ) : (
                  <FinanceNotice
                    error
                    message="শিক্ষার্থীর আগের বকেয়া থেকে একটি নির্বাচন করুন।"
                  />
                )}
                <label className="block space-y-1 text-xs">
                  এখন জমা (টাকা)
                  <Input
                    name="paidAmount"
                    type="number"
                    min="0.01"
                    max={selectedFee ? balanceFor(selectedFee) : undefined}
                    step="0.01"
                    required
                    defaultValue={selectedFee ? balanceFor(selectedFee) : ""}
                    className="bg-white"
                  />
                </label>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setCollectionMode("new");
                    setSelectedFeeId("");
                    setFeeAmount("");
                    setPaidAmount("0");
                  }}
                >
                  নতুন ফি নথিভুক্ত করুন
                </Button>
              </>
            ) : (
              <>
                <label className="block space-y-1 text-xs">
                  ফি ক্যাটাগরি
                  <select
                    name="feeType"
                    required
                    value={feeType}
                    onChange={(event) => {
                      setFeeType(
                        event.target.value as FeeStructureCreate["feeType"],
                      );
                    }}
                    className="h-9 w-full rounded-md border border-input bg-white px-2 text-xs"
                  >
                    {Object.entries(feeTypes).map(([key, label]) => (
                      <option key={key} value={key}>
                        {label}
                      </option>
                    ))}
                  </select>
                </label>
                {(feeType === "monthly" || feeType === "hostel") && (
                  <label className="block space-y-1 text-xs">
                    কোন মাসের ফি
                    <Input
                      name="feeMonth"
                      type="month"
                      required
                      defaultValue={localDate().slice(0, 7)}
                      className="bg-white"
                    />
                  </label>
                )}
                {feeType === "exam" && (
                  <label className="block space-y-1 text-xs">
                    কোন পরীক্ষার ফি
                    <select
                      name="examId"
                      required
                      defaultValue=""
                      className="h-9 w-full rounded-md border border-input bg-white px-2 text-xs"
                    >
                      <option value="">পরীক্ষা নির্বাচন করুন</option>
                      {classExams.map((exam) => (
                        <option key={exam.id} value={exam.id}>
                          {exam.name} · {exam.academicYear}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
                <label className="block space-y-1 text-xs">
                  মোট ধার্য ফি (টাকা)
                  <Input
                    name="amount"
                    type="number"
                    min="0.01"
                    step="0.01"
                    required
                    value={feeAmount}
                    onChange={(event) => setFeeAmount(event.target.value)}
                    className="bg-white"
                  />
                </label>
                <label className="block space-y-1 text-xs">
                  এখন জমা (টাকা)
                  <Input
                    name="paidAmount"
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    value={paidAmount}
                    onChange={(event) => setPaidAmount(event.target.value)}
                    className="bg-white"
                  />
                </label>
                {!feePaidInFull && (
                  <label className="block space-y-1 text-xs">
                    ফি জমার শেষ তারিখ
                    <Input
                      name="dueDate"
                      type="date"
                      required
                      defaultValue={localDate()}
                      className="bg-white"
                    />
                  </label>
                )}
              </>
            )}

            <label className="block space-y-1 text-xs">
              পরিশোধের মাধ্যম
              <select
                name="paymentMethod"
                required={collectionMode === "existing"}
                defaultValue="cash"
                className="h-9 w-full rounded-md border border-input bg-white px-2 text-xs"
              >
                {methods.map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            <label className="block space-y-1 text-xs">
              লেনদেন আইডি (ঐচ্ছিক)
              <Input name="transactionId" className="bg-white" />
            </label>
            <label className="block space-y-1 text-xs">
              জমার তারিখ ও সময়
              <Input
                name="paidAt"
                type="datetime-local"
                defaultValue={localDateTime(new Date().toISOString())}
                className="bg-white"
              />
            </label>
            <label className="block space-y-1 text-xs">
              মন্তব্য
              <textarea
                name="remarks"
                rows={3}
                className="w-full rounded-md border border-input bg-white px-2 py-2 text-xs"
              />
            </label>
            {formError && <FinanceNotice error message={formError} />}
            {collectFee.error && (
              <FinanceNotice
                error
                message={getApiErrorMessage(collectFee.error)}
              />
            )}
            {classes.isError && (
              <FinanceNotice error message={getApiErrorMessage(classes.error)} />
            )}
            {students.isError && (
              <FinanceNotice error message={getApiErrorMessage(students.error)} />
            )}
            {exams.isError && (
              <FinanceNotice error message={getApiErrorMessage(exams.error)} />
            )}
            {collectFee.isPending && (
              <FinanceNotice message="তথ্য সংরক্ষণ হচ্ছে…" />
            )}
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
              >
                বাতিল
              </Button>
              <Button
                permissionAction="create"
                type="submit"
                disabled={
                  collectFee.isPending ||
                  (collectionMode === "existing" && !selectedFee)
                }
              >
                {collectFee.isPending ? "সংরক্ষণ হচ্ছে…" : "সংরক্ষণ"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
