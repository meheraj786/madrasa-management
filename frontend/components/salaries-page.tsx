"use client";

import { useMemo, useState, type FormEvent } from "react";
import {
  Printer,
  Plus,
  Search,
  Wallet,
} from "lucide-react";
import { matchesDatePeriod } from "@/lib/report-export";
import {
  useAllStaff,
  useAllTeachers,
  useCreateSalary,
  useDeleteSalary,
  useSalaries,
  useUpdateSalary,
} from "@/hooks/api-hooks";
import { getApiErrorMessage } from "@/server/api-client";
import {
  salaryCreateSchema,
  type SalaryRecord,
} from "@/validators/salary";
import {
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

const money = new Intl.NumberFormat("bn-BD", {
  style: "currency",
  currency: "BDT",
  maximumFractionDigits: 2,
});
const monthFormat = new Intl.DateTimeFormat("bn-BD", {
  month: "long",
  year: "numeric",
});
const monthLabel = (month: string) =>
  monthFormat.format(new Date(`${month}-01T00:00:00`));

const paymentMethods = [
  ["cash", "নগদ"],
  ["bkash", "বিকাশ"],
  ["nagad", "নগদ (Nagad)"],
  ["bank", "ব্যাংক"],
] as const;
const methodLabels = Object.fromEntries(paymentMethods);
const pageSize = 10;
const emptySalaryRecords: SalaryRecord[] = [];

export function SalariesPage() {
  const [recipientType, setRecipientType] = useState<"all" | "teacher" | "staff">("all");
  const [search, setSearch] = useState("");
  const [period, setPeriod] = useState<"all" | "date" | "month" | "year">("all");
  const [periodValue, setPeriodValue] = useState("");
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<SalaryRecord | null>(null);
  const [formError, setFormError] = useState("");
  const [type, setType] = useState<"teacher" | "staff">("teacher");
  const [teacherId, setTeacherId] = useState("");
  const [staffId, setStaffId] = useState("");
  const [salaryMonth, setSalaryMonth] = useState(localDate().slice(0, 7));
  const [paymentDate, setPaymentDate] = useState(localDate());
  const [baseSalary, setBaseSalary] = useState("");
  const [dailySalaryRate, setDailySalaryRate] = useState("");
  const [deductions, setDeductions] = useState("0");
  const [extraDutyAllowance, setExtraDutyAllowance] = useState("0");
  const [bonus, setBonus] = useState("0");
  const [previousDue, setPreviousDue] = useState("0");
  const [totalPaidInput, setTotalPaidInput] = useState("");
  const [paymentAmountInput, setPaymentAmountInput] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [voucherNumber, setVoucherNumber] = useState("");
  const [remarks, setRemarks] = useState("");

  const salariesQuery = useSalaries(
    recipientType === "all" ? undefined : recipientType,
  );
  const teachersQuery = useAllTeachers();
  const staffQuery = useAllStaff();
  const createSalary = useCreateSalary();
  const updateSalary = useUpdateSalary();
  const deleteSalary = useDeleteSalary();

  const records = salariesQuery.data ?? emptySalaryRecords;
  const teachers = teachersQuery.data?.data ?? [];
  const staff = staffQuery.data?.data ?? [];
  const filtered = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return records
      .filter((record) => {
        const name =
          record.recipientType === "teacher"
            ? `${record.teacher?.name ?? ""} ${record.teacher?.nameBn ?? ""} ${record.teacher?.teacherId ?? ""}`
            : `${record.staff?.name ?? ""}`;
        return (
          (!query || name.toLocaleLowerCase().includes(query)) &&
          (period === "date"
            ? matchesDatePeriod(record.paymentDate, period, periodValue)
            : matchesDatePeriod(record.salaryMonth, period, periodValue))
        );
      })
      .sort((a, b) =>
        b.salaryMonth.localeCompare(a.salaryMonth),
      );
  }, [period, periodValue, records, search]);
  const pageCount = Math.ceil(filtered.length / pageSize);
  const pageRows = filtered.slice((page - 1) * pageSize, page * pageSize);
  const totalPayable = filtered.reduce(
    (sum, record) => sum + Number(record.totalPayable),
    0,
  );
  const totalPaidAmount = filtered.reduce(
    (sum, record) => sum + Number(record.totalPaid),
    0,
  );
  const totalBalance = filtered.reduce(
    (sum, record) => sum + Number(record.balance),
    0,
  );
  const selectedRecipientId = type === "teacher" ? teacherId : staffId;
  const matchingRecord =
    !editing && selectedRecipientId
      ? records.find(
          (record) =>
            record.recipientType === type &&
            record.salaryMonth === salaryMonth &&
            (type === "teacher"
              ? record.teacherId === selectedRecipientId
              : record.staffId === selectedRecipientId),
        )
      : undefined;

  const loadExistingPayment = (record: SalaryRecord) => {
    setBaseSalary(String(record.baseSalary));
    setPaymentDate(localDate());
    setDailySalaryRate(
      record.dailySalaryRate == null ? "" : String(record.dailySalaryRate),
    );
    setDeductions(String(record.deductions ?? 0));
    setExtraDutyAllowance(String(record.extraDutyAllowance ?? 0));
    setBonus(String(record.bonus ?? 0));
    setPreviousDue(String(record.previousDue ?? 0));
    setPaymentAmountInput("");
    setPaymentMethod(record.paymentMethod);
    setVoucherNumber("");
    setRemarks(record.remarks ?? "");
  };
  const loadRecipientDefaults = (
    recipientType: "teacher" | "staff",
    recipientId: string,
    month: string,
  ) => {
    const existing = records.find(
      (record) =>
        record.recipientType === recipientType &&
        record.salaryMonth === month &&
        (recipientType === "teacher"
          ? record.teacherId
          : record.staffId) === recipientId,
    );
    if (existing) {
      loadExistingPayment(existing);
      return;
    }

    const recipient =
      recipientType === "teacher"
        ? teachers.find((item) => item.id === recipientId)
        : staff.find((item) => item.id === recipientId);
    setBaseSalary(recipient ? String(recipient.salary) : "");
    setPaymentDate(localDate());
    setDailySalaryRate("");
    setDeductions("0");
    setExtraDutyAllowance("0");
    setBonus("0");
    setPreviousDue("0");
    setTotalPaidInput("");
    setPaymentAmountInput("");
    setPaymentMethod("cash");
    setVoucherNumber("");
    setRemarks("");
  };

  const resetForm = () => {
    setType("teacher");
    setTeacherId("");
    setStaffId("");
    setSalaryMonth(localDate().slice(0, 7));
    setPaymentDate(localDate());
    setBaseSalary("");
    setDailySalaryRate("");
    setDeductions("0");
    setExtraDutyAllowance("0");
    setBonus("0");
    setPreviousDue("0");
    setTotalPaidInput("");
    setPaymentAmountInput("");
    setPaymentMethod("cash");
    setVoucherNumber("");
    setRemarks("");
  };
  const openForm = (record?: SalaryRecord) => {
    setEditing(record ?? null);
    setFormError("");
    if (record) {
      setType(record.recipientType);
      setTeacherId(record.teacherId ?? "");
      setStaffId(record.staffId ?? "");
      setSalaryMonth(record.salaryMonth);
      setPaymentDate(record.paymentDate);
      setBaseSalary(String(record.baseSalary));
      setDailySalaryRate(
        record.dailySalaryRate == null ? "" : String(record.dailySalaryRate),
      );
      setDeductions(String(record.deductions ?? 0));
      setExtraDutyAllowance(String(record.extraDutyAllowance ?? 0));
      setBonus(String(record.bonus ?? 0));
      setPreviousDue(String(record.previousDue ?? 0));
      setTotalPaidInput(String(record.totalPaid));
      setPaymentAmountInput("");
      setPaymentMethod(record.paymentMethod);
      setVoucherNumber(record.voucherNumber ?? "");
      setRemarks(record.remarks ?? "");
    } else {
      resetForm();
    }
    setOpen(true);
  };
  const selectRecipient = (value: string) => {
    loadRecipientDefaults(type, value, salaryMonth);
    if (type === "teacher") {
      setTeacherId(value);
    } else {
      setStaffId(value);
    }
  };
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = salaryCreateSchema.safeParse({
      recipientType: type,
      teacherId: type === "teacher" ? teacherId || null : null,
      staffId: type === "staff" ? staffId || null : null,
      salaryMonth,
      paymentDate,
      baseSalary,
      dailySalaryRate: dailySalaryRate || null,
      deductions: type === "teacher" ? deductions : 0,
      extraDutyAllowance: type === "teacher" ? extraDutyAllowance : 0,
      bonus: type === "teacher" ? bonus : 0,
      previousDue,
      totalPaid: editing
        ? totalPaidInput
        : matchingRecord
          ? Number(matchingRecord.totalPaid) + Number(paymentAmountInput || 0)
          : totalPaidInput,
      paymentMethod,
      voucherNumber,
      remarks: remarks.trim() || null,
    });
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? "বেতনের তথ্য যাচাই করুন");
      return;
    }
    const onSuccess = () => setOpen(false);
    if (matchingRecord && !editing && Number(paymentAmountInput) <= 0) {
      setFormError("এই মাসের অতিরিক্ত পরিশোধের পরিমাণ লিখুন।");
      return;
    }
    if (editing) {
      updateSalary.mutate(
        { id: editing.id, data: parsed.data },
        { onSuccess },
      );
    } else if (matchingRecord) {
      updateSalary.mutate(
        { id: matchingRecord.id, data: parsed.data },
        { onSuccess },
      );
    } else {
      createSalary.mutate(parsed.data, { onSuccess });
    }
  };

  const calculatedPreview =
    type === "teacher"
      ? Number(baseSalary || 0) -
        Number(deductions || 0) +
        Number(extraDutyAllowance || 0) +
        Number(bonus || 0) +
        Number(previousDue || 0)
      : Number(baseSalary || 0) + Number(previousDue || 0);
  const totalPaidPreview = editing
    ? Number(totalPaidInput || 0)
    : matchingRecord
      ? Number(matchingRecord.totalPaid) + Number(paymentAmountInput || 0)
      : Number(totalPaidInput || 0);

  const printReceipt = (record: SalaryRecord) => {
    const personName =
      record.recipientType === "teacher"
        ? record.teacher?.nameBn || record.teacher?.name
        : record.staff?.name;
    const escape = (value: unknown) =>
      String(value ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;");
    const receipt = window.open("", "_blank", "width=900,height=700");
    if (!receipt) return;
    receipt.document.write(`
      <html>
        <head>
          <title>Salary Receipt</title>
          <style>
            body { font-family: Arial, "Noto Sans Bengali", sans-serif; color:#062e20; padding:32px; }
            .sheet { max-width:820px; margin:auto; border:2px solid #16845b; padding:28px; }
            h1,h2,p { margin:8px 0; } table { width:100%; border-collapse:collapse; margin-top:18px; }
            td,th { border:1px solid #bdd8ca; padding:9px; text-align:left; } th { width:42%; background:#edf8f2; }
            .signatures { display:flex; justify-content:space-between; margin-top:70px; }
            .signature { width:28%; border-top:1px solid #333; text-align:center; padding-top:8px; }
            @media print { body { padding:0; } }
          </style>
        </head>
        <body>
          <div class="sheet">
            <h1>Salary / বেতন রশিদ</h1>
            <h2>${escape(personName ?? "—")}</h2>
            <p>${record.recipientType === "teacher" ? "শিক্ষক" : "কর্মচারী"} · ${escape(monthLabel(record.salaryMonth))}</p>
            <table>
              <tr><th>মূল বেতন</th><td>${money.format(Number(record.baseSalary))}</td></tr>
              ${record.recipientType === "teacher" ? `<tr><th>দৈনিক বেতনের হার</th><td>${record.dailySalaryRate == null ? "—" : money.format(Number(record.dailySalaryRate))}</td></tr><tr><th>কর্তন</th><td>${money.format(Number(record.deductions ?? 0))}</td></tr><tr><th>অতিরিক্ত দায়িত্ব সম্মানি</th><td>${money.format(Number(record.extraDutyAllowance ?? 0))}</td></tr><tr><th>বোনাস</th><td>${money.format(Number(record.bonus ?? 0))}</td></tr>` : ""}
              <tr><th>আগের বাকি</th><td>${money.format(Number(record.previousDue ?? 0))}</td></tr>
              <tr><th>মোট প্রাপ্য</th><td>${money.format(Number(record.totalPayable))}</td></tr>
              <tr><th>মোট পরিশোধ</th><td>${money.format(Number(record.totalPaid))}</td></tr>
              <tr><th>বাকি</th><td>${money.format(Number(record.balance))}</td></tr>
              <tr><th>পরিশোধের মাধ্যম</th><td>${escape(methodLabels[record.paymentMethod] ?? record.paymentMethod)}</td></tr>
              <tr><th>ভাউচার নম্বর</th><td>${escape(record.voucherNumber || "—")}</td></tr>
              <tr><th>পরিশোধের তারিখ</th><td>${escape(formatDate(record.paymentDate))}</td></tr>
              <tr><th>মন্তব্য</th><td>${escape(record.remarks || "—")}</td></tr>
            </table>
            <div class="signatures">
              <div class="signature">প্রদানকারীর স্বাক্ষর</div>
              <div class="signature">বেতনভুকের স্বাক্ষর</div>
              <div class="signature">অনুমোদনকারী</div>
            </div>
          </div>
        </body>
      </html>
    `);
    receipt.document.close();
    receipt.focus();
    receipt.print();
  };

  const mutationError =
    createSalary.error ?? updateSalary.error ?? deleteSalary.error;

  return (
    <>
      <section className="mb-3 grid grid-cols-2 gap-2 xl:grid-cols-4">
        <Card className="rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
          <CardContent className="p-3">
            <p className="text-[10px] text-muted-foreground">বেতনভুক</p>
            <p className="mt-2 text-2xl font-bold">{bnNumber.format(filtered.length)}</p>
          </CardContent>
        </Card>
        <Card className="rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
          <CardContent className="p-3">
            <p className="text-[10px] text-muted-foreground">মোট প্রাপ্য</p>
            <p className="mt-2 text-xl font-bold">{money.format(totalPayable)}</p>
          </CardContent>
        </Card>
        <Card className="rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
          <CardContent className="p-3">
            <p className="text-[10px] text-muted-foreground">মোট পরিশোধ</p>
            <p className="mt-2 text-xl font-bold text-primary">{money.format(totalPaidAmount)}</p>
          </CardContent>
        </Card>
        <Card className="rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
          <CardContent className="p-3">
            <p className="text-[10px] text-muted-foreground">মোট বাকি</p>
            <p className="mt-2 text-xl font-bold text-amber-700">{money.format(totalBalance)}</p>
          </CardContent>
        </Card>
      </section>

      <Card className="mb-3 rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
        <CardContent className="grid gap-2 p-3 sm:grid-cols-2 lg:grid-cols-[minmax(220px,1fr)_170px_150px_170px_auto] sm:p-4">
          <label className="relative">
            <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(event) => { setSearch(event.target.value); setPage(1); }}
              placeholder="শিক্ষক বা কর্মচারীর নাম"
              className="h-9 bg-white pl-9 text-xs"
            />
          </label>
          <select
            value={recipientType}
            onChange={(event) => { setRecipientType(event.target.value as typeof recipientType); setPage(1); }}
            className="h-9 rounded-md border border-input bg-white px-2 text-xs"
          >
            <option value="all">শিক্ষক ও কর্মচারী</option>
            <option value="teacher">শিক্ষক বেতন</option>
            <option value="staff">কর্মচারী বেতন</option>
          </select>
          <select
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
            aria-label="বেতনের সময়সীমা"
            className="h-9 rounded-md border border-input bg-white px-2 text-xs"
          >
            <option value="all">সব সময়</option>
            <option value="date">পরিশোধের তারিখ</option>
            <option value="month">বেতনের মাস</option>
            <option value="year">বেতন বছর</option>
          </select>
          {period !== "all" ? (
            <Input
              type={period === "date" ? "date" : period === "month" ? "month" : "number"}
              min={period === "year" ? "1900" : undefined}
              max={period === "year" ? "2200" : undefined}
              value={periodValue}
              onChange={(event) => {
                setPeriodValue(event.target.value);
                setPage(1);
              }}
              aria-label={period === "date" ? "বেতন প্রদানের তারিখ" : period === "month" ? "বেতনের মাস" : "বেতনের বছর"}
              className="h-9 bg-white text-xs"
            />
          ) : <div />}
          <Button permissionAction="create" className="h-9 text-xs" onClick={() => openForm()}>
            <Plus /> বেতন নথিভুক্ত
          </Button>
        </CardContent>
      </Card>

      {mutationError && (
        <div className="mb-3">
          <AcademicNotice error>{getApiErrorMessage(mutationError)}</AcademicNotice>
        </div>
      )}

      <Card className="rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
        <CardHeader className="px-4 pb-0 pt-3">
          <CardTitle className="flex items-center gap-2 text-sm">
            <Wallet className="size-4 text-primary" /> বেতনের তালিকা
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 p-3 sm:p-4">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>বেতনভুক</TableHead>
                  <TableHead>মাস</TableHead>
                  <TableHead>মূল বেতন</TableHead>
                  <TableHead>মোট প্রাপ্য</TableHead>
                  <TableHead>পরিশোধ</TableHead>
                  <TableHead>বাকি</TableHead>
                  <TableHead>ভাউচার</TableHead>
                  <TableHead className="text-right">কার্যক্রম</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {salariesQuery.isPending ? (
                  <TableRow><TableCell colSpan={8} className="h-24 text-center text-xs text-muted-foreground">বেতন লোড হচ্ছে…</TableCell></TableRow>
                ) : pageRows.length === 0 ? (
                  <TableRow><TableCell colSpan={8} className="h-24 text-center text-xs text-muted-foreground">কোনো বেতন রেকর্ড পাওয়া যায়নি।</TableCell></TableRow>
                ) : pageRows.map((record) => {
                  const name =
                    record.recipientType === "teacher"
                      ? record.teacher?.nameBn || record.teacher?.name
                      : record.staff?.name;
                  return (
                    <TableRow key={record.id}>
                      <TableCell>
                        <span className="block text-xs font-semibold">{name ?? "নাম পাওয়া যায়নি"}</span>
                        <span className="text-[10px] text-muted-foreground">
                          {record.recipientType === "teacher" ? "শিক্ষক" : "কর্মচারী"}
                        </span>
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-xs">{monthLabel(record.salaryMonth)}</TableCell>
                      <TableCell className="whitespace-nowrap text-xs">{money.format(Number(record.baseSalary))}</TableCell>
                      <TableCell className="whitespace-nowrap text-xs font-semibold">{money.format(Number(record.totalPayable))}</TableCell>
                      <TableCell className="whitespace-nowrap text-xs">{money.format(Number(record.totalPaid))}</TableCell>
                      <TableCell className="whitespace-nowrap text-xs text-amber-700">{money.format(Number(record.balance))}</TableCell>
                      <TableCell className="text-xs">{record.voucherNumber || "—"}</TableCell>
                      <TableCell>
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label="বেতন রশিদ প্রিন্ট"
                            onClick={() => printReceipt(record)}
                          >
                            <Printer />
                          </Button>
                          <AcademicRecordActions
                            label="বেতন"
                            onEdit={() => openForm(record)}
                            onDelete={() => deleteSalary.mutate(record.id)}
                            deleting={deleteSalary.isPending}
                          />
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
          <AcademicPagination
            page={page}
            pageCount={pageCount}
            onChange={setPage}
            disabled={salariesQuery.isPending}
          />
        </CardContent>
      </Card>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent className="overflow-y-auto sm:max-w-lg">
          <SheetHeader>
            <SheetTitle>
              {editing
                ? "বেতন সম্পাদনা"
                : matchingRecord
                  ? "এই মাসের বকেয়া বেতন পরিশোধ"
                  : "নতুন বেতন নথি"}
            </SheetTitle>
            <SheetDescription>বেতনভুক, মাস ও পরিশোধের বিস্তারিত দিন।</SheetDescription>
          </SheetHeader>
          <form key={editing?.id ?? "new"} onSubmit={submit} className="space-y-3 px-4 pb-5">
            <label className="block space-y-1 text-xs">
              বেতনভুকের ধরন
              <select
                value={type}
                disabled={Boolean(editing)}
                onChange={(event) => {
                  setType(event.target.value as "teacher" | "staff");
                  setTeacherId("");
                  setStaffId("");
                  setBaseSalary("");
                  setDailySalaryRate("");
                  setDeductions("0");
                  setExtraDutyAllowance("0");
                  setBonus("0");
                  setPreviousDue("0");
                  setTotalPaidInput("");
                  setPaymentAmountInput("");
                }}
                className="h-9 w-full rounded-md border border-input bg-white px-2 text-xs"
              >
                <option value="teacher">শিক্ষক বেতন</option>
                <option value="staff">কর্মচারী বেতন</option>
              </select>
            </label>
            {type === "teacher" ? (
              <label className="block space-y-1 text-xs">
                শিক্ষক
                <select
                  value={teacherId}
                  disabled={Boolean(editing)}
                  onChange={(event) => selectRecipient(event.target.value)}
                  required
                  className="h-9 w-full rounded-md border border-input bg-white px-2 text-xs"
                >
                  <option value="">শিক্ষক নির্বাচন করুন</option>
                  {teachers.map((teacher) => (
                    <option key={teacher.id} value={teacher.id}>
                      {teacher.nameBn || teacher.name} · {teacher.teacherId}
                    </option>
                  ))}
                </select>
              </label>
            ) : (
              <label className="block space-y-1 text-xs">
                কর্মচারী
                <select
                  value={staffId}
                  disabled={Boolean(editing)}
                  onChange={(event) => selectRecipient(event.target.value)}
                  required
                  className="h-9 w-full rounded-md border border-input bg-white px-2 text-xs"
                >
                  <option value="">কর্মচারী নির্বাচন করুন</option>
                  {staff.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name} · {item.designation}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block space-y-1 text-xs">
                বেতনের মাস
                <Input
                  type="month"
                  required
                  value={salaryMonth}
                  onChange={(event) => {
                    const nextMonth = event.target.value;
                    setSalaryMonth(nextMonth);
                    loadRecipientDefaults(type, selectedRecipientId, nextMonth);
                  }}
                  className="bg-white"
                />
              </label>
              <label className="block space-y-1 text-xs">
                পরিশোধের তারিখ
                <Input type="date" required value={paymentDate} onChange={(event) => setPaymentDate(event.target.value)} className="bg-white" />
              </label>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block space-y-1 text-xs">
                মূল বেতন
                <Input type="number" min="0" step="0.01" required value={baseSalary} onChange={(event) => setBaseSalary(event.target.value)} className="bg-white" />
              </label>
              {type === "teacher" && (
                <label className="block space-y-1 text-xs">
                  দৈনিক বেতনের হার (ঐচ্ছিক)
                  <Input type="number" min="0" step="0.01" value={dailySalaryRate} onChange={(event) => setDailySalaryRate(event.target.value)} className="bg-white" />
                </label>
              )}
            </div>
            {type === "teacher" && (
              <div className="grid gap-3 sm:grid-cols-3">
                <label className="block space-y-1 text-xs">
                  কর্তন
                  <Input type="number" min="0" step="0.01" value={deductions} onChange={(event) => setDeductions(event.target.value)} className="bg-white" />
                </label>
                <label className="block space-y-1 text-xs">
                  দায়িত্ব সম্মানি
                  <Input type="number" min="0" step="0.01" value={extraDutyAllowance} onChange={(event) => setExtraDutyAllowance(event.target.value)} className="bg-white" />
                </label>
                <label className="block space-y-1 text-xs">
                  বোনাস
                  <Input type="number" min="0" step="0.01" value={bonus} onChange={(event) => setBonus(event.target.value)} className="bg-white" />
                </label>
              </div>
            )}
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block space-y-1 text-xs">
                আগের বাকি
                <Input type="number" min="0" step="0.01" value={previousDue} onChange={(event) => setPreviousDue(event.target.value)} className="bg-white" />
              </label>
              <label className="block space-y-1 text-xs">
                {matchingRecord && !editing
                  ? "এই মাসে আগে পরিশোধিত"
                  : editing
                    ? "মোট পরিশোধ"
                    : "এই মাসে পরিশোধিত"}
                {matchingRecord && !editing ? (
                  <Input
                    type="number"
                    value={Number(matchingRecord.totalPaid)}
                    disabled
                    className="bg-muted"
                  />
                ) : (
                  <Input
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    value={totalPaidInput}
                    onChange={(event) => setTotalPaidInput(event.target.value)}
                    className="bg-white"
                  />
                )}
              </label>
            </div>
            {matchingRecord && !editing && (
              <label className="block space-y-1 text-xs">
                এবার অতিরিক্ত পরিশোধ
                <Input
                  type="number"
                  min="0.01"
                  step="0.01"
                  required
                  value={paymentAmountInput}
                  onChange={(event) =>
                    setPaymentAmountInput(event.target.value)
                  }
                  className="bg-white"
                />
              </label>
            )}
            <div className="rounded-md bg-emerald-50 p-3 grid grid-cols-2 gap-2 text-xs">
              <span className="text-muted-foreground">মোট প্রাপ্য</span>
              <strong className="text-right">{money.format(calculatedPreview)}</strong>
              <span className="text-muted-foreground">মোট পরিশোধ</span>
              <strong className="text-right">{money.format(totalPaidPreview)}</strong>
              <span className="text-muted-foreground">মোট বাকি</span>
              <strong className="text-right text-amber-700">
                {money.format(Math.max(calculatedPreview - totalPaidPreview, 0))}
              </strong>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block space-y-1 text-xs">
                পরিশোধের মাধ্যম
                <select value={paymentMethod} onChange={(event) => setPaymentMethod(event.target.value)} className="h-9 w-full rounded-md border border-input bg-white px-2 text-xs">
                  {paymentMethods.map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
              </label>
              <label className="block space-y-1 text-xs">
                ভাউচার নম্বর (ঐচ্ছিক)
                <Input value={voucherNumber} onChange={(event) => setVoucherNumber(event.target.value)} className="bg-white" />
              </label>
            </div>
            <label className="block space-y-1 text-xs">
              মন্তব্য
              <Textarea value={remarks} onChange={(event) => setRemarks(event.target.value)} className="min-h-20 bg-white" />
            </label>
            {formError && <AcademicNotice error>{formError}</AcademicNotice>}
            {mutationError && (
              <AcademicNotice error>{getApiErrorMessage(mutationError)}</AcademicNotice>
            )}
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>বাতিল</Button>
              <Button permissionAction={editing ? "update" : "create"} type="submit" disabled={createSalary.isPending || updateSalary.isPending}>
                {editing
                  ? "হালনাগাদ"
                  : matchingRecord
                    ? "পরিশোধ যোগ করুন"
                    : "সংরক্ষণ"}
              </Button>
            </div>
          </form>
        </SheetContent>
      </Sheet>
    </>
  );
}
