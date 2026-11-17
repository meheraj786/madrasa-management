"use client";

import { useMemo, useState, type FormEvent } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Banknote,
  BookOpenCheck,
  CreditCard,
  Download,
  Plus,
  Printer,
  Search,
  UsersRound,
} from "lucide-react";
import {
  feePaymentHooks,
  feeStructureHooks,
  studentFeeHooks,
  useAllClasses,
  useAllFeePayments,
  useAllFeeStructures,
  useAllStudents,
  useAllStudentFees,
} from "@/hooks/api-hooks";
import { getApiErrorMessage } from "@/server/api-client";
import { exportCsv, matchesDatePeriod, printReport } from "@/lib/report-export";
import {
  feePaymentCreateSchema,
  feeStructureCreateSchema,
  studentFeeCreateSchema,
  type FeePaymentCreate,
  type FeeStructureCreate,
  type StudentFeeCreate,
} from "@/validators/finance";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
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
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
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
  localDateTime,
  RecordActions,
} from "@/components/finance-ui";

type FeeStructure = FeeStructureCreate & { id: string };
type StudentFee = StudentFeeCreate & { id: string; createdAt?: string };
type FeePayment = FeePaymentCreate & { id: string; paidAt: string };
type Student = {
  id: string;
  name: string;
  nameBn: string;
  studentId: string;
  rollNumber: string;
  classId: string;
};
type ClassRecord = {
  id: string;
  name: string;
  section?: string | null;
  academicYear: string;
};
type Tab = "payments" | "dues" | "structures";
type FormKind = "payment" | "due" | "structure";
type EditingRecord =
  | { kind: "payment"; record: FeePayment }
  | { kind: "due"; record: StudentFee }
  | { kind: "structure"; record: FeeStructure }
  | null;
type DeleteTarget = { kind: FormKind; id: string } | null;
const emptyDueRows: StudentFee[] = [];
const emptyStructureRows: FeeStructure[] = [];
const classLabel = (record?: ClassRecord) =>
  record
    ? `${record.name}${record.section ? ` · ${record.section}` : ""} · ${record.academicYear}`
    : "ক্লাস তথ্য নেই";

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
  const [structuresPage, setStructuresPage] = useState(1);
  const [search, setSearch] = useState("");
  const [period, setPeriod] = useState<"all" | "date" | "month" | "year">("all");
  const [periodValue, setPeriodValue] = useState("");
  const [formKind, setFormKind] = useState<FormKind>("payment");
  const [editing, setEditing] = useState<EditingRecord>(null);
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget>(null);
  const [open, setOpen] = useState(false);
  const [formError, setFormError] = useState("");

  const payments = useAllFeePayments();
  const dues = useAllStudentFees();
  const structures = useAllFeeStructures();
  const students = useAllStudents();
  const classes = useAllClasses();
  const createPayment = feePaymentHooks.useCreate();
  const updatePayment = feePaymentHooks.useUpdate();
  const deletePayment = feePaymentHooks.useDelete();
  const createDue = studentFeeHooks.useCreate();
  const updateDue = studentFeeHooks.useUpdate();
  const deleteDue = studentFeeHooks.useDelete();
  const createStructure = feeStructureHooks.useCreate();
  const updateStructure = feeStructureHooks.useUpdate();
  const deleteStructure = feeStructureHooks.useDelete();

  const paymentRows = (payments.data?.data ?? []) as FeePayment[];
  const dueRows = (dues.data?.data ?? emptyDueRows) as StudentFee[];
  const structureRows = (structures.data?.data ?? emptyStructureRows) as FeeStructure[];
  const studentRows = students.data?.data as Student[] | undefined;
  const classRows = classes.data?.data as ClassRecord[] | undefined;
  const studentMap = useMemo(
    () => new Map((studentRows ?? []).map((student) => [student.id, student])),
    [studentRows],
  );
  const classMap = useMemo(
    () => new Map((classRows ?? []).map((record) => [record.id, record])),
    [classRows],
  );
  const dueMap = useMemo(
    () => new Map(dueRows.map((record) => [record.id, record])),
    [dueRows],
  );
  const structureMap = useMemo(
    () => new Map(structureRows.map((record) => [record.id, record])),
    [structureRows],
  );
  const paymentTotal = paymentRows.reduce((sum, record) => sum + Number(record.amount), 0);
  const outstandingTotal = dueRows
    .filter((record) => record.status === "pending" || record.status === "overdue")
    .reduce((sum, record) => sum + Number(record.amount), 0);
  const mutationErrors = [
    createPayment.error, updatePayment.error, deletePayment.error,
    createDue.error, updateDue.error, deleteDue.error,
    createStructure.error, updateStructure.error, deleteStructure.error,
  ].filter(Boolean);
  const listError =
    payments.error ?? dues.error ?? structures.error ?? students.error ?? classes.error;
  const currentPage =
    tab === "payments" ? paymentsPage : tab === "dues" ? duesPage : structuresPage;
  const setCurrentPage =
    tab === "payments" ? setPaymentsPage : tab === "dues" ? setDuesPage : setStructuresPage;
  const normalizedSearch = search.trim().toLocaleLowerCase();
  const filteredPaymentRows = paymentRows.filter((row) => {
    const due = dueMap.get(row.studentFeeId);
    const student = due ? studentMap.get(due.studentId) : undefined;
    return (
      (!normalizedSearch ||
        `${student?.name ?? ""} ${student?.nameBn ?? ""} ${student?.studentId ?? ""} ${row.transactionId ?? ""}`
          .toLocaleLowerCase()
          .includes(normalizedSearch)) &&
      matchesDatePeriod(row.paidAt, period, periodValue)
    );
  });
  const filteredDueRows = dueRows.filter((row) => {
    const student = studentMap.get(row.studentId);
    const structure = structureMap.get(row.feeStructureId);
    return (
      (!normalizedSearch ||
        `${student?.name ?? ""} ${student?.nameBn ?? ""} ${student?.studentId ?? ""} ${structure ? feeTypes[structure.feeType] : ""}`
          .toLocaleLowerCase()
          .includes(normalizedSearch)) &&
      matchesDatePeriod(row.dueDate, period, periodValue)
    );
  });
  const filteredStructureRows = structureRows.filter((row) => !normalizedSearch ||
    `${classLabel(classMap.get(row.classId))} ${feeTypes[row.feeType]} ${row.academicYear}`
      .toLocaleLowerCase()
      .includes(normalizedSearch));
  const currentTotalRows =
    tab === "payments" ? filteredPaymentRows.length :
    tab === "dues" ? filteredDueRows.length : filteredStructureRows.length;
  const currentPageCount = Math.ceil(currentTotalRows / 20);
  const visiblePaymentRows = filteredPaymentRows.slice((paymentsPage - 1) * 20, paymentsPage * 20);
  const visibleDueRows = filteredDueRows.slice((duesPage - 1) * 20, duesPage * 20);
  const visibleStructureRows = filteredStructureRows.slice((structuresPage - 1) * 20, structuresPage * 20);
  const reportHeaders =
    tab === "payments"
      ? ["তারিখ", "শিক্ষার্থী", "ফি-এর ধরন", "মাধ্যম", "পরিমাণ", "লেনদেন আইডি"]
      : tab === "dues"
        ? ["শিক্ষার্থী", "ক্লাস", "ফি-এর ধরন", "শেষ তারিখ", "ধার্য", "অবস্থা"]
        : ["ক্লাস", "ফি-এর ধরন", "শিক্ষাবর্ষ", "পরিমাণ", "অবস্থা"];
  const reportRows =
    tab === "payments"
      ? filteredPaymentRows.map((row) => {
          const due = dueMap.get(row.studentFeeId);
          const student = due ? studentMap.get(due.studentId) : undefined;
          const structure = due ? structureMap.get(due.feeStructureId) : undefined;
          return [
            row.paidAt.slice(0, 10),
            student?.nameBn ?? student?.name ?? "শিক্ষার্থী তথ্য নেই",
            structure ? feeTypes[structure.feeType] : "—",
            methodLabels[row.paymentMethod] ?? row.paymentMethod,
            formatTaka(Number(row.amount)),
            row.transactionId ?? "—",
          ];
        })
      : tab === "dues"
        ? filteredDueRows.map((row) => {
            const student = studentMap.get(row.studentId);
            const structure = structureMap.get(row.feeStructureId);
            return [
              student?.nameBn ?? student?.name ?? "শিক্ষার্থী তথ্য নেই",
              classLabel(classMap.get(student?.classId ?? "")),
              structure ? feeTypes[structure.feeType] : "—",
              row.dueDate.slice(0, 10),
              formatTaka(Number(row.amount)),
              feeStatuses[row.status],
            ];
          })
        : filteredStructureRows.map((row) => [
            classLabel(classMap.get(row.classId)),
            feeTypes[row.feeType],
            row.academicYear,
            formatTaka(Number(row.amount)),
            row.isActive ? "সক্রিয়" : "নিষ্ক্রিয়",
          ]);

  const openForm = (kind: FormKind, record?: FeePayment | StudentFee | FeeStructure) => {
    setFormKind(kind);
    if (!record) setEditing(null);
    else if (kind === "payment") setEditing({ kind, record: record as FeePayment });
    else if (kind === "due") setEditing({ kind, record: record as StudentFee });
    else setEditing({ kind, record: record as FeeStructure });
    setFormError("");
    setOpen(true);
  };
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    let result:
      | ReturnType<typeof feePaymentCreateSchema.safeParse>
      | ReturnType<typeof studentFeeCreateSchema.safeParse>
      | ReturnType<typeof feeStructureCreateSchema.safeParse>;
    if (formKind === "structure") {
      result = feeStructureCreateSchema.safeParse({
        classId: data.get("classId"),
        feeType: data.get("feeType"),
        amount: data.get("amount"),
        academicYear: data.get("academicYear"),
        isActive: data.get("isActive") === "on",
      });
    } else if (formKind === "due") {
      result = studentFeeCreateSchema.safeParse({
        studentId: data.get("studentId"),
        feeStructureId: data.get("feeStructureId"),
        amount: data.get("amount"),
        dueDate: data.get("dueDate"),
        status: data.get("status"),
      });
    } else {
      const paidAt = String(data.get("paidAt") ?? "");
      result = feePaymentCreateSchema.safeParse({
        studentFeeId: data.get("studentFeeId"),
        amount: data.get("amount"),
        paymentMethod: data.get("paymentMethod"),
        transactionId: String(data.get("transactionId") ?? "").trim() || null,
        paidAt: paidAt ? new Date(paidAt).toISOString() : undefined,
        remarks: String(data.get("remarks") ?? "").trim() || null,
      });
    }
    if (!result.success) {
      setFormError(result.error.issues[0]?.message ?? "তথ্য যাচাই করুন।");
      return;
    }
    const onSuccess = () => setOpen(false);
    if (formKind === "structure" && result.success) {
      const value = result.data as FeeStructureCreate;
      if (editing?.kind === "structure") updateStructure.mutate({ id: editing.record.id, data: value }, { onSuccess });
      else createStructure.mutate(value, { onSuccess });
    } else if (formKind === "due" && result.success) {
      const value = result.data as StudentFeeCreate;
      if (editing?.kind === "due") updateDue.mutate({ id: editing.record.id, data: value }, { onSuccess });
      else createDue.mutate(value, { onSuccess });
    } else if (formKind === "payment" && result.success) {
      const value = result.data as FeePaymentCreate;
      if (editing?.kind === "payment") updatePayment.mutate({ id: editing.record.id, data: value }, { onSuccess });
      else createPayment.mutate(value, { onSuccess });
    }
  };
  const deleting =
    deleteTarget?.kind === "payment" ? deletePayment.isPending :
    deleteTarget?.kind === "due" ? deleteDue.isPending :
    deleteStructure.isPending;
  const confirmDelete = () => {
    if (!deleteTarget) return;
    const onSuccess = () => setDeleteTarget(null);
    if (deleteTarget.kind === "payment") deletePayment.mutate(deleteTarget.id, { onSuccess });
    else if (deleteTarget.kind === "due") deleteDue.mutate(deleteTarget.id, { onSuccess });
    else deleteStructure.mutate(deleteTarget.id, { onSuccess });
  };
  const isSaving =
    createPayment.isPending || updatePayment.isPending ||
    createDue.isPending || updateDue.isPending ||
    createStructure.isPending || updateStructure.isPending;
  const title =
    formKind === "payment" ? "পেমেন্ট" :
    formKind === "due" ? "শিক্ষার্থী ফি" : "ফি কাঠামো";

  return (
    <>
      <section className="mb-3 grid grid-cols-2 gap-2 xl:grid-cols-4">
        <FinanceMetric title="সংগৃহীত পেমেন্ট" value={formatTaka(paymentTotal)} detail="বর্তমান পৃষ্ঠার পেমেন্ট" icon={Banknote} />
        <FinanceMetric title="পূর্ণ বকেয়া ফি" value={formatTaka(outstandingTotal)} detail="বকেয়া / মেয়াদোত্তীর্ণ অবস্থা, বর্তমান পৃষ্ঠা" icon={CreditCard} tone="amber" />
        <FinanceMetric title="শিক্ষার্থী ফি" value={(dues.data?.pagination.total ?? 0).toLocaleString("bn-BD")} detail="মোট নথিভুক্ত ফি" icon={UsersRound} />
        <FinanceMetric title="ফি কাঠামো" value={(structures.data?.pagination.total ?? 0).toLocaleString("bn-BD")} detail="মোট নির্ধারিত কাঠামো" icon={BookOpenCheck} />
      </section>

      <Card className="mb-3 rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
        <CardContent className="space-y-3 p-3 sm:p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1">
              {([
                ["payments", "পেমেন্ট"],
                ["dues", "শিক্ষার্থী ফি / বকেয়া"],
                ["structures", "ফি কাঠামো"],
              ] as const).map(([key, label]) => (
                <Button key={key} variant={tab === key ? "default" : "outline"} size="sm" onClick={() => { setTab(key); setSearch(""); }}>
                  {label}
                </Button>
              ))}
            </div>
            <Button size="sm" onClick={() => openForm(tab === "payments" ? "payment" : tab === "dues" ? "due" : "structure")}>
              <Plus /> {tab === "payments" ? "পেমেন্ট নথিভুক্ত" : tab === "dues" ? "শিক্ষার্থী ফি যোগ" : "ফি কাঠামো যোগ"}
            </Button>
          </div>
          <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-56 max-w-lg flex-1">
            <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={search} onChange={(event) => { setSearch(event.target.value); setPaymentsPage(1); setDuesPage(1); setStructuresPage(1); }} placeholder="রেকর্ড খুঁজুন" className="h-9 bg-white pl-9 text-xs" aria-label="ফি রেকর্ড খুঁজুন" />
          </div>
          {(tab === "payments" || tab === "dues") && <>
            <Select value={period} onValueChange={(value) => { setPeriod((value ?? "all") as typeof period); setPeriodValue(""); setPaymentsPage(1); }}>
              <SelectTrigger className="h-9 w-36 bg-white text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">সব সময়</SelectItem>
                <SelectItem value="date">তারিখ অনুযায়ী</SelectItem>
                <SelectItem value="month">মাস অনুযায়ী</SelectItem>
                <SelectItem value="year">বছর অনুযায়ী</SelectItem>
              </SelectContent>
            </Select>
            {period !== "all" && <Input
              type={period === "year" ? "number" : period}
              min={period === "year" ? "1900" : undefined}
              max={period === "year" ? "2200" : undefined}
              value={periodValue}
              onChange={(event) => { setPeriodValue(event.target.value); setPaymentsPage(1); }}
              aria-label={period === "date"
                ? tab === "payments" ? "পেমেন্টের তারিখ" : "ফি পরিশোধের শেষ তারিখ"
                : period === "month" ? "পেমেন্টের মাস" : "পেমেন্টের বছর"}
              className="h-9 w-40 bg-white text-xs"
            />}
          </>}
          <Button variant="outline" size="sm" onClick={() => exportCsv("fees.csv", reportHeaders, reportRows)}><Download /> Export CSV</Button>
          <Button variant="outline" size="sm" onClick={() => printReport(tab === "payments" ? "পেমেন্টের হিসাব" : tab === "dues" ? "শিক্ষার্থী ফি ও বকেয়া" : "ফি কাঠামো", reportHeaders, reportRows)}><Printer /> প্রিন্ট</Button>
          </div>
        </CardContent>
      </Card>

      {listError && <div className="mb-3"><FinanceNotice error message={getApiErrorMessage(listError)} /></div>}
      {mutationErrors.map((error, index) => <div className="mb-3" key={index}><FinanceNotice error message={getApiErrorMessage(error)} /></div>)}

      <FinanceTableFrame
        title={tab === "payments" ? "পেমেন্টের হিসাব" : tab === "dues" ? "শিক্ষার্থী ফি ও বকেয়া" : "নির্ধারিত ফি কাঠামো"}
        description={tab === "payments" ? "শিক্ষার্থীর জমা ও পরিশোধের মাধ্যম" : tab === "dues" ? "প্রতিটি শিক্ষার্থীর নির্ধারিত ফি ও অবস্থা" : "ক্লাস, ফি-এর ধরন ও শিক্ষাবর্ষভিত্তিক নির্ধারণ"}
        count={currentTotalRows}
      >
        <div className="overflow-x-auto">
          <Table>
            {tab === "payments" ? <>
              <TableHeader><TableRow><TableHead>তারিখ</TableHead><TableHead>শিক্ষার্থী</TableHead><TableHead>ফি-এর ধরন</TableHead><TableHead>মাধ্যম</TableHead><TableHead className="text-right">পরিমাণ</TableHead><TableHead>লেনদেন আইডি</TableHead><TableHead className="text-right">অ্যাকশন</TableHead></TableRow></TableHeader>
              <TableBody>
                {payments.isPending ? <TableRow><TableCell colSpan={7}><EmptyFinanceRows>পেমেন্ট লোড হচ্ছে…</EmptyFinanceRows></TableCell></TableRow> :
                  visiblePaymentRows.length === 0 ? <TableRow><TableCell colSpan={7}><EmptyFinanceRows>কোনো পেমেন্ট পাওয়া যায়নি।</EmptyFinanceRows></TableCell></TableRow> :
                  visiblePaymentRows.map((row) => {
                    const due = dueMap.get(row.studentFeeId);
                    const student = due ? studentMap.get(due.studentId) : undefined;
                    const structure = due ? structureMap.get(due.feeStructureId) : undefined;
                    return <TableRow key={row.id}>
                      <TableCell className="whitespace-nowrap text-xs">{new Intl.DateTimeFormat("bn-BD", { day: "numeric", month: "short", year: "numeric" }).format(new Date(row.paidAt))}</TableCell>
                      <TableCell className="min-w-36"><span className="block text-xs font-semibold">{student?.nameBn ?? student?.name ?? "শিক্ষার্থী তথ্য নেই"}</span><span className="text-[10px] text-muted-foreground">{student?.studentId ?? row.studentFeeId.slice(0, 8)}</span></TableCell>
                      <TableCell className="text-xs">{structure ? feeTypes[structure.feeType] : "—"}</TableCell>
                      <TableCell className="text-xs">{methodLabels[row.paymentMethod] ?? row.paymentMethod}</TableCell>
                      <TableCell className="whitespace-nowrap text-right text-xs font-bold">{formatTaka(Number(row.amount))}</TableCell>
                      <TableCell className="text-xs">{row.transactionId || "—"}</TableCell>
                      <TableCell><RecordActions title="পেমেন্ট" onEdit={() => openForm("payment", row)} onDelete={() => setDeleteTarget({ kind: "payment", id: row.id })} deleteOpen={deleteTarget?.id === row.id} onDeleteOpenChange={(value) => !value && setDeleteTarget(null)} deleting={deletePayment.isPending} onConfirmDelete={confirmDelete} /></TableCell>
                    </TableRow>;
                  })}
              </TableBody>
            </> : tab === "dues" ? <>
              <TableHeader><TableRow><TableHead>শিক্ষার্থী</TableHead><TableHead>ক্লাস</TableHead><TableHead>ফি-এর ধরন</TableHead><TableHead>শেষ তারিখ</TableHead><TableHead className="text-right">ধার্য</TableHead><TableHead>অবস্থা</TableHead><TableHead className="text-right">অ্যাকশন</TableHead></TableRow></TableHeader>
              <TableBody>
                {dues.isPending ? <TableRow><TableCell colSpan={7}><EmptyFinanceRows>শিক্ষার্থী ফি লোড হচ্ছে…</EmptyFinanceRows></TableCell></TableRow> :
                  visibleDueRows.length === 0 ? <TableRow><TableCell colSpan={7}><EmptyFinanceRows>কোনো ফি রেকর্ড পাওয়া যায়নি।</EmptyFinanceRows></TableCell></TableRow> :
                  visibleDueRows.map((row) => {
                    const student = studentMap.get(row.studentId);
                    const structure = structureMap.get(row.feeStructureId);
                    return <TableRow key={row.id}>
                      <TableCell className="min-w-36"><span className="block text-xs font-semibold">{student?.nameBn ?? student?.name ?? "শিক্ষার্থী তথ্য নেই"}</span><span className="text-[10px] text-muted-foreground">{student?.studentId ?? row.studentId.slice(0, 8)}</span></TableCell>
                      <TableCell className="text-xs">{classLabel(classMap.get(student?.classId ?? ""))}</TableCell>
                      <TableCell className="text-xs">{structure ? feeTypes[structure.feeType] : "—"}</TableCell>
                      <TableCell className="whitespace-nowrap text-xs">{new Intl.DateTimeFormat("bn-BD", { day: "numeric", month: "short", year: "numeric" }).format(new Date(`${row.dueDate.slice(0, 10)}T00:00:00`))}</TableCell>
                      <TableCell className="whitespace-nowrap text-right text-xs font-bold">{formatTaka(Number(row.amount))}</TableCell>
                      <TableCell><span className={`rounded-full px-2 py-1 text-[10px] ${row.status === "paid" ? "bg-emerald-100 text-emerald-900" : row.status === "overdue" ? "bg-rose-100 text-rose-900" : "bg-amber-100 text-amber-900"}`}>{feeStatuses[row.status]}</span></TableCell>
                      <TableCell><RecordActions title="শিক্ষার্থী ফি" onEdit={() => openForm("due", row)} onDelete={() => setDeleteTarget({ kind: "due", id: row.id })} deleteOpen={deleteTarget?.id === row.id} onDeleteOpenChange={(value) => !value && setDeleteTarget(null)} deleting={deleteDue.isPending} onConfirmDelete={confirmDelete} /></TableCell>
                    </TableRow>;
                  })}
              </TableBody>
            </> : <>
              <TableHeader><TableRow><TableHead>ক্লাস</TableHead><TableHead>ফি-এর ধরন</TableHead><TableHead>শিক্ষাবর্ষ</TableHead><TableHead className="text-right">পরিমাণ</TableHead><TableHead>অবস্থা</TableHead><TableHead className="text-right">অ্যাকশন</TableHead></TableRow></TableHeader>
              <TableBody>
                {structures.isPending ? <TableRow><TableCell colSpan={6}><EmptyFinanceRows>ফি কাঠামো লোড হচ্ছে…</EmptyFinanceRows></TableCell></TableRow> :
                  visibleStructureRows.length === 0 ? <TableRow><TableCell colSpan={6}><EmptyFinanceRows>কোনো ফি কাঠামো পাওয়া যায়নি।</EmptyFinanceRows></TableCell></TableRow> :
                  visibleStructureRows.map((row) => <TableRow key={row.id}>
                    <TableCell className="text-xs font-semibold">{classLabel(classMap.get(row.classId))}</TableCell>
                    <TableCell className="text-xs">{feeTypes[row.feeType]}</TableCell>
                    <TableCell className="text-xs">{row.academicYear}</TableCell>
                    <TableCell className="whitespace-nowrap text-right text-xs font-bold">{formatTaka(Number(row.amount))}</TableCell>
                    <TableCell><span className={`rounded-full px-2 py-1 text-[10px] ${row.isActive ? "bg-emerald-100 text-emerald-900" : "bg-muted text-muted-foreground"}`}>{row.isActive ? "সক্রিয়" : "নিষ্ক্রিয়"}</span></TableCell>
                    <TableCell><RecordActions title="ফি কাঠামো" onEdit={() => openForm("structure", row)} onDelete={() => setDeleteTarget({ kind: "structure", id: row.id })} deleteOpen={deleteTarget?.id === row.id} onDeleteOpenChange={(value) => !value && setDeleteTarget(null)} deleting={deleteStructure.isPending} onConfirmDelete={confirmDelete} /></TableCell>
                  </TableRow>)}
              </TableBody>
            </>}
          </Table>
        </div>
        <PageControls
          page={currentPage}
          pageCount={currentPageCount}
          onChange={setCurrentPage}
          disabled={payments.isPending || dues.isPending || structures.isPending}
        />
      </FinanceTableFrame>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent className="overflow-y-auto sm:max-w-lg">
          <SheetHeader>
            <SheetTitle>{editing ? `${title} সম্পাদনা` : `${title} নথিভুক্ত`}</SheetTitle>
            <SheetDescription>প্রয়োজনীয় তথ্য দিয়ে সংরক্ষণ করুন।</SheetDescription>
          </SheetHeader>
          <form key={`${formKind}-${editing ? "edit" : "new"}`} onSubmit={submit} className="space-y-3 px-4 pb-5">
            {formKind === "structure" ? <>
              <label className="block space-y-1 text-xs">ক্লাস
                <Select
                  name="classId"
                  required
                  defaultValue={editing?.kind === "structure" ? editing.record.classId : ""}
                  itemToStringLabel={(value) => classLabel(classMap.get(value))}
                >
                  <SelectTrigger className="w-full bg-white text-xs"><SelectValue placeholder="ক্লাস নির্বাচন করুন" /></SelectTrigger>
                  <SelectContent>
                    {(classRows ?? []).map((record) => (
                      <SelectItem key={record.id} value={record.id}>{classLabel(record)}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </label>
              <label className="block space-y-1 text-xs">ফি-এর ধরন<select name="feeType" required defaultValue={editing?.kind === "structure" ? editing.record.feeType : "monthly"} className="h-9 w-full rounded-md border border-input bg-white px-2 text-xs">{Object.entries(feeTypes).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label>
              <label className="block space-y-1 text-xs">শিক্ষাবর্ষ<Input name="academicYear" required defaultValue={editing?.kind === "structure" ? editing.record.academicYear : new Date().getFullYear().toString()} className="bg-white" /></label>
              <label className="block space-y-1 text-xs">পরিমাণ (টাকা)<Input name="amount" type="number" min="0.01" step="0.01" required defaultValue={editing?.kind === "structure" ? editing.record.amount : ""} className="bg-white" /></label>
              <label className="flex items-center gap-2 text-xs"><input type="checkbox" name="isActive" defaultChecked={editing?.kind === "structure" ? editing.record.isActive : true} /> সক্রিয় ফি কাঠামো</label>
            </> : formKind === "due" ? <>
              <label className="block space-y-1 text-xs">শিক্ষার্থী
                <Select
                  name="studentId"
                  required
                  defaultValue={editing?.kind === "due" ? editing.record.studentId : ""}
                  itemToStringLabel={(value) => {
                    const student = studentMap.get(value);
                    return student ? `${student.nameBn || student.name} · ${student.studentId}` : "";
                  }}
                >
                  <SelectTrigger className="w-full bg-white text-xs"><SelectValue placeholder="শিক্ষার্থী নির্বাচন করুন" /></SelectTrigger>
                  <SelectContent>
                    {(studentRows ?? []).map((student) => (
                      <SelectItem key={student.id} value={student.id}>{student.nameBn || student.name} · {student.studentId}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </label>
              <label className="block space-y-1 text-xs">ফি কাঠামো
                <Select
                  name="feeStructureId"
                  required
                  defaultValue={editing?.kind === "due" ? editing.record.feeStructureId : ""}
                  itemToStringLabel={(value) => {
                    const structure = structureMap.get(value);
                    return structure
                      ? `${classLabel(classMap.get(structure.classId))} · ${feeTypes[structure.feeType]} · ${formatTaka(Number(structure.amount))}`
                      : "";
                  }}
                >
                  <SelectTrigger className="w-full bg-white text-xs"><SelectValue placeholder="ফি কাঠামো নির্বাচন করুন" /></SelectTrigger>
                  <SelectContent>
                    {structureRows.map((record) => (
                      <SelectItem key={record.id} value={record.id}>
                        {classLabel(classMap.get(record.classId))} · {feeTypes[record.feeType]} · {formatTaka(Number(record.amount))}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </label>
              <label className="block space-y-1 text-xs">ধার্য পরিমাণ (টাকা)<Input name="amount" type="number" min="0.01" step="0.01" required defaultValue={editing?.kind === "due" ? editing.record.amount : ""} className="bg-white" /></label>
              <label className="block space-y-1 text-xs">পরিশোধের শেষ তারিখ<Input name="dueDate" type="date" required defaultValue={editing?.kind === "due" ? editing.record.dueDate.slice(0, 10) : ""} className="bg-white" /></label>
              <label className="block space-y-1 text-xs">অবস্থা<select name="status" required defaultValue={editing?.kind === "due" ? editing.record.status : "pending"} className="h-9 w-full rounded-md border border-input bg-white px-2 text-xs">{Object.entries(feeStatuses).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label>
            </> : <>
              <label className="block space-y-1 text-xs">শিক্ষার্থী ফি
                <Select
                  name="studentFeeId"
                  required
                  defaultValue={editing?.kind === "payment" ? editing.record.studentFeeId : ""}
                  itemToStringLabel={(value) => {
                    const due = dueMap.get(value);
                    const student = due ? studentMap.get(due.studentId) : undefined;
                    return due
                      ? `${student?.nameBn ?? student?.name ?? "শিক্ষার্থী"} · ${student?.studentId ?? ""} · ${feeStatuses[due.status]} · ${formatTaka(Number(due.amount))}`
                      : "";
                  }}
                >
                  <SelectTrigger className="w-full bg-white text-xs"><SelectValue placeholder="বকেয়া ফি নির্বাচন করুন" /></SelectTrigger>
                  <SelectContent>
                    {dueRows.filter((due) =>
                      due.status !== "paid" ||
                      editing?.kind === "payment" && editing.record.studentFeeId === due.id,
                    ).map((due) => {
                      const student = studentMap.get(due.studentId);
                      return <SelectItem key={due.id} value={due.id}>
                        {student?.nameBn ?? student?.name ?? "শিক্ষার্থী"} · {student?.studentId ?? "ID"} · {feeStatuses[due.status]} · {formatTaka(Number(due.amount))}
                      </SelectItem>;
                    })}
                  </SelectContent>
                </Select>
              </label>
              <label className="block space-y-1 text-xs">জমার পরিমাণ (টাকা)<Input name="amount" type="number" min="0.01" step="0.01" required defaultValue={editing?.kind === "payment" ? editing.record.amount : ""} className="bg-white" /></label>
              <label className="block space-y-1 text-xs">পরিশোধের মাধ্যম<select name="paymentMethod" required defaultValue={editing?.kind === "payment" ? editing.record.paymentMethod : "cash"} className="h-9 w-full rounded-md border border-input bg-white px-2 text-xs">{methods.map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label>
              <label className="block space-y-1 text-xs">লেনদেন আইডি (ঐচ্ছিক)<Input name="transactionId" defaultValue={editing?.kind === "payment" ? editing.record.transactionId ?? "" : ""} className="bg-white" /></label>
              <label className="block space-y-1 text-xs">জমার তারিখ ও সময়<Input name="paidAt" type="datetime-local" defaultValue={localDateTime(editing?.kind === "payment" ? editing.record.paidAt : undefined)} className="bg-white" /></label>
              <label className="block space-y-1 text-xs">মন্তব্য<textarea name="remarks" rows={3} defaultValue={editing?.kind === "payment" ? editing.record.remarks ?? "" : ""} className="w-full rounded-md border border-input bg-white px-2 py-2 text-xs" /></label>
            </>}
            {formError && <FinanceNotice error message={formError} />}
            {formKind === "due" && students.isError && <FinanceNotice error message={getApiErrorMessage(students.error)} />}
            {formKind === "structure" && classes.isError && <FinanceNotice error message={getApiErrorMessage(classes.error)} />}
            {formKind === "due" && structures.isError && <FinanceNotice error message={getApiErrorMessage(structures.error)} />}
            {isSaving && <FinanceNotice message="তথ্য সংরক্ষণ হচ্ছে…" />}
            <div className="flex justify-end gap-2 pt-2"><Button type="button" variant="outline" onClick={() => setOpen(false)}>বাতিল</Button><Button type="submit" disabled={isSaving}>{editing ? "হালনাগাদ" : "সংরক্ষণ"}</Button></div>
          </form>
        </SheetContent>
      </Sheet>

      <AlertDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(value) => !value && setDeleteTarget(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>রেকর্ডটি মুছবেন?</AlertDialogTitle>
            <AlertDialogDescription>
              এই কাজটি পূর্বাবস্থায় ফেরানো যাবে না।
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>বাতিল</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={deleting}
              onClick={confirmDelete}
            >
              {deleting ? "মুছছে…" : "মুছে ফেলুন"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
