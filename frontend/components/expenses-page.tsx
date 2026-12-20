"use client";

import { useMemo, useState, type FormEvent } from "react";
import {
  Banknote,
  ClipboardList,
  Download,
  Plus,
  Printer,
  Search,
  Wallet,
} from "lucide-react";
import {
  expenseHooks,
  useAllExpenses,
  useAllTeachers,
} from "@/hooks/api-hooks";
import { MonthFilter } from "@/components/month-filter";
import { getApiErrorMessage } from "@/server/api-client";
import { expenseCreateSchema, type ExpenseCreate } from "@/validators/finance";
import { exportCsv, matchesDatePeriod, printReport } from "@/lib/report-export";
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
  EmptyFinanceRows,
  FinancePagination,
  FinanceMetric,
  FinanceNotice,
  FinanceTableFrame,
  formatTaka,
  localDate,
  RecordActions,
} from "@/components/finance-ui";

type Expense = ExpenseCreate & { id: string; createdAt?: string };
const categories: Record<ExpenseCreate["category"], string> = {
  matbakh: "মাতবাখ",
  abashon: "আবাসন",
  owajifa: "ওয়াজিফা",
  shikkha_unnoyon: "শিক্ষা উন্নয়ন",
  onushthan: "অনুষ্ঠান",
  procharona: "প্রচারণা",
  appayon: "আপ্যায়ন",
  jatayat: "যাতায়াত",
  other: "অন্যান্য",
  salary: "বেতন",
  food: "খাবার",
  utility: "ইউটিলিটি",
  maintenance: "রক্ষণাবেক্ষণ",
  office: "অফিস",
};
const newCategories: ExpenseCreate["category"][] = [
  "matbakh",
  "abashon",
  "owajifa",
  "shikkha_unnoyon",
  "onushthan",
  "procharona",
  "appayon",
  "jatayat",
  "other",
];
const legacyCategories: ExpenseCreate["category"][] = [
  "salary",
  "food",
  "utility",
  "maintenance",
  "office",
];
const methods = [
  ["cash", "নগদ"],
  ["bkash", "বিকাশ"],
  ["nagad", "নগদ (Nagad)"],
  ["bank", "ব্যাংক"],
] as const;
const methodLabels: Record<string, string> = Object.fromEntries(methods);

export function ExpensesPage() {
  const [page, setPage] = useState(1);
  const expenses = useAllExpenses();
  const teachersQuery = useAllTeachers();
  const createExpense = expenseHooks.useCreate();
  const updateExpense = expenseHooks.useUpdate();
  const removeExpense = expenseHooks.useDelete();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [period, setPeriod] = useState<"all" | "date" | "month" | "year">("all");
  const [periodValue, setPeriodValue] = useState("");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Expense | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [formError, setFormError] = useState("");
  const [selectedCategory, setSelectedCategory] =
    useState<ExpenseCreate["category"]>("matbakh");
  const [selectedTeacherId, setSelectedTeacherId] = useState("");
  const [salaryMonth, setSalaryMonth] = useState("");
  const [quantityValue, setQuantityValue] = useState("");
  const [rateValue, setRateValue] = useState("");
  const [amountValue, setAmountValue] = useState("");

  const records = expenses.data?.data as Expense[] | undefined;
  const teacherRows = teachersQuery.data?.data;
  const teachers = teacherRows ?? [];
  const teacherMap = useMemo(
    () => new Map((teacherRows ?? []).map((teacher) => [teacher.id, teacher])),
    [teacherRows],
  );
  const rows = useMemo(() => (records ?? []).filter((row) => {
    const query = search.trim().toLocaleLowerCase();
    const teacher = row.teacherId ? teacherMap.get(row.teacherId) : undefined;
    return (!query || `${row.title} ${row.remarks ?? ""} ${teacher?.name ?? ""} ${teacher?.nameBn ?? ""} ${row.salaryMonth ?? ""}`.toLocaleLowerCase().includes(query)) &&
      (category === "all" || row.category === category) &&
      matchesDatePeriod(row.expenseDate, period, periodValue);
  }).sort((a, b) => b.expenseDate.localeCompare(a.expenseDate)), [records, search, category, period, periodValue, teacherMap]);
  const pageSize = 20;
  const pageCount = Math.ceil(rows.length / pageSize);
  const pageRows = rows.slice((page - 1) * pageSize, page * pageSize);
  const total = rows.reduce((sum, row) => sum + Number(row.amount), 0);
  const currentMonthTotal = rows.filter((row) => {
    const date = new Date(`${row.expenseDate.slice(0, 10)}T00:00:00`);
    const now = new Date();
    return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
  }).reduce((sum, row) => sum + Number(row.amount), 0);
  const mutationError = createExpense.error ?? updateExpense.error ?? removeExpense.error;

  const openForm = (record?: Expense) => {
    setEditing(record ?? null);
    setSelectedCategory(record?.category ?? "matbakh");
    setSelectedTeacherId(record?.teacherId ?? "");
    setSalaryMonth(record?.salaryMonth ?? localDate().slice(0, 7));
    setQuantityValue(record?.quantity == null ? "" : String(record.quantity));
    setRateValue(record?.rate == null ? "" : String(record.rate));
    setAmountValue(record ? String(record.amount) : "");
    setFormError("");
    setOpen(true);
  };
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const result = expenseCreateSchema.safeParse({
      category: data.get("category"),
      title: String(data.get("title") ?? "").trim() || null,
      amount: amountValue,
      quantity: quantityValue || null,
      rate: rateValue || null,
      expenseDate: data.get("expenseDate"),
      paymentMethod: data.get("paymentMethod"),
      teacherId:
        selectedCategory === "salary" ? selectedTeacherId || null : null,
      salaryMonth: selectedCategory === "salary" ? salaryMonth || null : null,
      remarks: String(data.get("remarks") ?? "").trim() || null,
    });
    if (!result.success) {
      setFormError(result.error.issues[0]?.message ?? "তথ্য যাচাই করুন।");
      return;
    }
    const onSuccess = () => setOpen(false);
    if (editing) updateExpense.mutate({ id: editing.id, data: result.data }, { onSuccess });
    else createExpense.mutate(result.data, { onSuccess });
  };
  const updateQuantity = (value: string) => {
    setQuantityValue(value);
    const quantity = Number(value);
    if (!value || !Number.isFinite(quantity) || quantity <= 0) return;
    const rate = Number(rateValue);
    const amount = Number(amountValue);
    if (rateValue && Number.isFinite(rate)) {
      setAmountValue((quantity * rate).toFixed(2));
    } else if (amountValue && Number.isFinite(amount) && amount > 0) {
      setRateValue((amount / quantity).toFixed(4));
    }
  };
  const updateRate = (value: string) => {
    setRateValue(value);
    const quantity = Number(quantityValue);
    const rate = Number(value);
    if (
      quantityValue &&
      Number.isFinite(quantity) &&
      quantity > 0 &&
      value &&
      Number.isFinite(rate)
    ) {
      setAmountValue((quantity * rate).toFixed(2));
    }
  };
  const updateAmount = (value: string) => {
    setAmountValue(value);
    const quantity = Number(quantityValue);
    const amount = Number(value);
    if (
      quantityValue &&
      Number.isFinite(quantity) &&
      quantity > 0 &&
      value &&
      Number.isFinite(amount) &&
      amount > 0
    ) {
      setRateValue((amount / quantity).toFixed(4));
    }
  };

  return (
    <>
      <section className="mb-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
        <FinanceMetric title="মোট ব্যয়" value={formatTaka(total)} detail="বর্তমান পৃষ্ঠার মোট" icon={Wallet} />
        <FinanceMetric title="এই মাসের ব্যয়" value={formatTaka(currentMonthTotal)} detail="চলতি মাসের হিসাব" icon={Banknote} />
        <FinanceMetric title="ব্যয়ের রেকর্ড" value={(records?.length ?? 0).toLocaleString("bn-BD")} detail="তালিকায় লোড করা রেকর্ড" icon={ClipboardList} />
      </section>

      <Card className="mb-3 rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
        <CardContent className="grid gap-2 p-3 sm:grid-cols-2 lg:grid-cols-[minmax(220px,1fr)_170px_140px_minmax(150px,170px)_auto_auto_auto] sm:p-4">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="বিবরণ খুঁজুন" aria-label="ব্যয় খুঁজুন" className="h-9 bg-white pl-9 text-xs" />
          </div>
          <Select value={category} onValueChange={(value) => { setCategory(value ?? "all"); setPage(1); }}>
            <SelectTrigger className="h-9 bg-white text-xs"><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="all">সকল খাত</SelectItem>{Object.entries(categories).map(([key, label]) => <SelectItem key={key} value={key}>{label}</SelectItem>)}</SelectContent>
          </Select>
          <Select value={period} onValueChange={(value) => { setPeriod((value ?? "all") as typeof period); setPeriodValue(""); setPage(1); }}>
            <SelectTrigger className="h-9 bg-white text-xs"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">সব সময়</SelectItem>
              <SelectItem value="date">তারিখ অনুযায়ী</SelectItem>
              <SelectItem value="month">মাস অনুযায়ী</SelectItem>
              <SelectItem value="year">বছর অনুযায়ী</SelectItem>
            </SelectContent>
          </Select>
          {period === "month" ? (
            <MonthFilter
              value={periodValue}
              onChange={(value) => { setPeriodValue(value); setPage(1); }}
              ariaLabel="ব্যয়ের মাস"
            />
          ) : period !== "all" ? (
            <Input
              type={period === "year" ? "number" : "date"}
              min={period === "year" ? "1900" : undefined}
              max={period === "year" ? "2200" : undefined}
              value={periodValue}
              onChange={(event) => { setPeriodValue(event.target.value); setPage(1); }}
              aria-label={period === "date" ? "ব্যয়ের তারিখ" : "ব্যয়ের বছর"}
              className="h-9 bg-white text-xs"
            />
          ) : <div />}
          <Button permissionAction="create" className="h-9 text-xs" onClick={() => openForm()}><Plus /> নতুন ব্যয়</Button>
          <Button
            variant="outline"
            className="h-9 text-xs"
            onClick={() =>
              exportCsv(
                "expenses.csv",
                ["তারিখ", "খাত", "বিবরণ", "পরিমাণ", "দর", "মোট মূল্য", "শিক্ষক", "বেতনের মাস", "মাধ্যম", "মন্তব্য"],
                rows.map((row) => [
                  row.expenseDate.slice(0, 10),
                  categories[row.category],
                  row.title ?? "",
                  row.quantity == null ? "" : Number(row.quantity),
                  row.rate == null ? "" : Number(row.rate),
                  Number(row.amount),
                  row.teacherId ? teacherMap.get(row.teacherId)?.nameBn ?? teacherMap.get(row.teacherId)?.name ?? "—" : "—",
                  row.salaryMonth ?? "—",
                  methodLabels[row.paymentMethod] ?? row.paymentMethod,
                  row.remarks ?? "",
                ]),
              )
            }
          >
            <Download /> Export CSV
          </Button>
          <Button
            variant="outline"
            className="h-9 text-xs"
            onClick={() =>
              printReport(
                "ব্যয়ের খতিয়ান",
                ["তারিখ", "খাত", "বিবরণ", "পরিমাণ", "দর", "মোট মূল্য", "শিক্ষক", "বেতনের মাস", "মাধ্যম", "মন্তব্য"],
                rows.map((row) => [
                  row.expenseDate.slice(0, 10),
                  categories[row.category],
                  row.title ?? "—",
                  row.quantity == null ? "—" : Number(row.quantity),
                  row.rate == null ? "—" : formatTaka(Number(row.rate)),
                  formatTaka(Number(row.amount)),
                  row.teacherId ? teacherMap.get(row.teacherId)?.nameBn ?? teacherMap.get(row.teacherId)?.name ?? "—" : "—",
                  row.salaryMonth ?? "—",
                  methodLabels[row.paymentMethod] ?? row.paymentMethod,
                  row.remarks ?? "—",
                ]),
              )
            }
          >
            <Printer /> প্রিন্ট
          </Button>
        </CardContent>
      </Card>
      {(expenses.isError || teachersQuery.isError) && (
        <div className="mb-3">
          <FinanceNotice
            error
            message={getApiErrorMessage(expenses.error ?? teachersQuery.error)}
          />
        </div>
      )}
      {mutationError && <div className="mb-3"><FinanceNotice error message={getApiErrorMessage(mutationError)} /></div>}

      <FinanceTableFrame title="ব্যয়ের খতিয়ান" description="প্রতিষ্ঠানের খরচ, খাত এবং পরিশোধের মাধ্যম" count={rows.length}>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader><TableRow><TableHead>তারিখ</TableHead><TableHead>খাত</TableHead><TableHead>ব্যয়ের বিবরণ</TableHead><TableHead>পরিশোধের মাধ্যম</TableHead><TableHead className="text-right">পরিমাণ / দর / মোট</TableHead><TableHead>মন্তব্য</TableHead><TableHead className="text-right">অ্যাকশন</TableHead></TableRow></TableHeader>
            <TableBody>
              {expenses.isPending ? <TableRow><TableCell colSpan={7}><EmptyFinanceRows>ব্যয়ের তথ্য লোড হচ্ছে…</EmptyFinanceRows></TableCell></TableRow> :
                pageRows.length === 0 ? <TableRow><TableCell colSpan={7}><EmptyFinanceRows>কোনো ব্যয়ের রেকর্ড পাওয়া যায়নি।</EmptyFinanceRows></TableCell></TableRow> :
                pageRows.map((row) => <TableRow key={row.id}>
                  <TableCell className="whitespace-nowrap text-xs">{new Intl.DateTimeFormat("bn-BD", { day: "numeric", month: "short", year: "numeric" }).format(new Date(`${row.expenseDate.slice(0, 10)}T00:00:00`))}</TableCell>
                  <TableCell><span className="rounded-full bg-emerald-100 px-2 py-1 text-[10px]">{categories[row.category]}</span></TableCell>
                  <TableCell className="min-w-44 text-xs font-semibold">
                    {row.title || "বিবরণ নেই"}
                    {row.category === "salary" && (
                      <span className="mt-1 block text-[9px] font-normal text-muted-foreground">
                        {row.teacherId
                          ? teacherMap.get(row.teacherId)?.nameBn ??
                            teacherMap.get(row.teacherId)?.name ??
                            "শিক্ষক তথ্য নেই"
                          : "শিক্ষক তথ্য নেই"}
                        {row.salaryMonth ? ` · ${row.salaryMonth}` : ""}
                      </span>
                    )}
                  </TableCell>
                  <TableCell className="text-xs">{methodLabels[row.paymentMethod] ?? row.paymentMethod}</TableCell>
                  <TableCell className="whitespace-nowrap text-right text-xs font-bold">
                    {row.quantity != null && (
                      <span className="mb-1 block text-[10px] font-normal text-muted-foreground">
                        {Number(row.quantity)} × {row.rate == null ? "—" : formatTaka(Number(row.rate))}
                      </span>
                    )}
                    {formatTaka(Number(row.amount))}
                  </TableCell>
                  <TableCell className="max-w-44 truncate text-xs text-muted-foreground">{row.remarks || "—"}</TableCell>
                  <TableCell><RecordActions title="ব্যয়" onEdit={() => openForm(row)} onDelete={() => setDeletingId(row.id)} deleteOpen={deletingId === row.id} onDeleteOpenChange={(value) => !value && setDeletingId(null)} deleting={removeExpense.isPending} onConfirmDelete={() => removeExpense.mutate(row.id, { onSuccess: () => setDeletingId(null) })} /></TableCell>
                </TableRow>)}
            </TableBody>
          </Table>
        </div>
        <FinancePagination
          page={page}
          pageCount={pageCount}
          onChange={setPage}
          disabled={expenses.isPending}
        />
      </FinanceTableFrame>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent className="overflow-y-auto sm:max-w-lg">
          <SheetHeader><SheetTitle>{editing ? "ব্যয় সম্পাদনা" : "নতুন ব্যয় নথিভুক্ত"}</SheetTitle><SheetDescription>ব্যয়ের বিবরণ ও পরিশোধের তথ্য দিন।</SheetDescription></SheetHeader>
          <form key={editing?.id ?? "new"} onSubmit={submit} className="space-y-3 px-4 pb-5">
            <label className="block space-y-1 text-xs">ব্যয়ের বিবরণ (ঐচ্ছিক)<Input name="title" defaultValue={editing?.title ?? ""} className="bg-white" /></label>
            <label className="block space-y-1 text-xs">খাত<select name="category" required value={selectedCategory} onChange={(event) => {
              const nextCategory = event.target.value as ExpenseCreate["category"];
              setSelectedCategory(nextCategory);
              if (nextCategory !== "salary") {
                setSelectedTeacherId("");
                setSalaryMonth("");
              } else if (!salaryMonth) {
                setSalaryMonth(localDate().slice(0, 7));
              }
            }} className="h-9 w-full rounded-md border border-input bg-white px-2 text-xs">{[
              ...newCategories,
              ...(editing && legacyCategories.includes(editing.category) ? [editing.category] : []),
            ].map((key) => <option key={key} value={key}>{categories[key]}</option>)}</select></label>
            {selectedCategory === "salary" && (
              <>
                <label className="block space-y-1 text-xs">
                  শিক্ষক
                  <Select
                    value={selectedTeacherId || "empty"}
                    itemToStringLabel={(value) => {
                      if (value === "empty") return "শিক্ষক নির্বাচন করুন";
                      const teacher = teachers.find((item) => item.id === value);
                      return teacher
                        ? `${teacher.nameBn || teacher.name} · ${teacher.teacherId}`
                        : "শিক্ষক তথ্য নেই";
                    }}
                    onValueChange={(value) =>
                      setSelectedTeacherId(value === "empty" ? "" : (value ?? ""))
                    }
                  >
                    <SelectTrigger className="h-9 w-full bg-white text-xs">
                      <SelectValue>
                        {selectedTeacherId
                          ? (() => {
                              const teacher = teachers.find(
                                (item) => item.id === selectedTeacherId,
                              );
                              return teacher
                                ? `${teacher.nameBn || teacher.name} · ${teacher.teacherId}`
                                : "শিক্ষক নির্বাচন করুন";
                            })()
                          : "শিক্ষক নির্বাচন করুন"}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="empty">শিক্ষক নির্বাচন করুন</SelectItem>
                      {teachers.map((teacher) => (
                        <SelectItem key={teacher.id} value={teacher.id}>
                          {teacher.nameBn || teacher.name} · {teacher.teacherId}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </label>
                <label className="block space-y-1 text-xs">
                  কোন মাসের বেতন
                  <Input
                    type="month"
                    required
                    value={salaryMonth}
                    onChange={(event) => setSalaryMonth(event.target.value)}
                    className="bg-white"
                  />
                </label>
              </>
            )}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <label className="block space-y-1 text-xs">পরিমাণ (ঐচ্ছিক)<Input name="quantity" type="number" min="0.01" step="0.01" value={quantityValue} onChange={(event) => updateQuantity(event.target.value)} className="bg-white" /></label>
              <label className="block space-y-1 text-xs">দর (ঐচ্ছিক)<Input name="rate" type="number" min="0" step="0.0001" value={rateValue} onChange={(event) => updateRate(event.target.value)} className="bg-white" /></label>
              <label className="block space-y-1 text-xs">মোট মূল্য<Input name="amount" type="number" min="0.01" step="0.01" required value={amountValue} onChange={(event) => updateAmount(event.target.value)} className="bg-white" /></label>
            </div>
            <label className="block space-y-1 text-xs">ব্যয়ের তারিখ<Input name="expenseDate" type="date" required defaultValue={editing?.expenseDate.slice(0, 10) ?? localDate()} className="bg-white" /></label>
            <label className="block space-y-1 text-xs">পরিশোধের মাধ্যম<select name="paymentMethod" required defaultValue={editing?.paymentMethod ?? "cash"} className="h-9 w-full rounded-md border border-input bg-white px-2 text-xs">{methods.map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label>
            <label className="block space-y-1 text-xs">মন্তব্য<textarea name="remarks" rows={3} defaultValue={editing?.remarks ?? ""} className="w-full rounded-md border border-input bg-white px-2 py-2 text-xs" /></label>
            {formError && <FinanceNotice error message={formError} />}
            {(createExpense.error ?? updateExpense.error) && <FinanceNotice error message={getApiErrorMessage(createExpense.error ?? updateExpense.error)} />}
            <div className="flex justify-end gap-2 pt-2"><Button type="button" variant="outline" onClick={() => setOpen(false)}>বাতিল</Button><Button permissionAction={editing ? "update" : "create"} type="submit" disabled={createExpense.isPending || updateExpense.isPending}>{editing ? "হালনাগাদ" : "সংরক্ষণ"}</Button></div>
          </form>
        </SheetContent>
      </Sheet>
    </>
  );
}
