"use client";

import { useMemo, useState, type FormEvent } from "react";
import {
  Download,
  HandCoins,
  Landmark,
  Plus,
  Printer,
  Search,
  UsersRound,
} from "lucide-react";
import { donationHooks, useAllDonations } from "@/hooks/api-hooks";
import { MonthFilter } from "@/components/month-filter";
import { getApiErrorMessage } from "@/server/api-client";
import {
  donationCreateSchema,
  donationUpdateSchema,
  type DonationCreate,
  type DonationType,
} from "@/validators/finance";
import {
  exportCsv,
  matchesDatePeriod,
  printReceipt,
  printReport,
} from "@/lib/report-export";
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
  localDateTime,
  RecordActions,
} from "@/components/finance-ui";

type Donation = Omit<DonationCreate, "donationType"> & {
  donationType: DonationType;
  id: string;
  createdAt?: string;
};

const donationLabels: Record<DonationType, string> = {
  zakat: "যাকাত",
  sadaqah: "সদকা",
  lillah: "লিল্লাহ",
  construction: "নির্মাণ",
  general: "সাধারণ",
  member_fee: "সদস্য ফি",
};
const donationInputTypes: DonationCreate["donationType"][] = [
  "zakat",
  "sadaqah",
  "lillah",
  "construction",
  "general",
];
const paymentLabels: Record<string, string> = {
  cash: "নগদ",
  bkash: "বিকাশ",
  nagad: "নগদ (Nagad)",
  bank: "ব্যাংক",
};
const paymentOptions = [
  ["cash", "নগদ"],
  ["bkash", "বিকাশ"],
  ["nagad", "নগদ (Nagad)"],
  ["bank", "ব্যাংক"],
] as const;
const formatDonationDate = (value?: string) =>
  value
    ? new Intl.DateTimeFormat("bn-BD", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }).format(new Date(value))
    : "—";

export function DonationsPage() {
  const [page, setPage] = useState(1);
  const donations = useAllDonations();
  const createDonation = donationHooks.useCreate();
  const updateDonation = donationHooks.useUpdate();
  const removeDonation = donationHooks.useDelete();
  const [search, setSearch] = useState("");
  const [type, setType] = useState("all");
  const [period, setPeriod] = useState<"all" | "date" | "month" | "year">("all");
  const [periodValue, setPeriodValue] = useState("");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Donation | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [formError, setFormError] = useState("");

  const records = donations.data?.data as Donation[] | undefined;
  const rows = useMemo(
    () =>
      (records ?? []).filter((row) => {
        const query = search.trim().toLocaleLowerCase();
        const matchesSearch =
          !query ||
          [
            row.donorName,
            row.donorPhone ?? "",
            row.receiptBookNumber ?? "",
            row.remarks ?? "",
          ]
            .join(" ")
            .toLocaleLowerCase()
            .includes(query);
        const receivedAt = row.receivedAt ?? row.createdAt;
        return matchesSearch &&
          (type === "all" || row.donationType === type) &&
          matchesDatePeriod(receivedAt, period, periodValue);
      }).sort((a, b) =>
        (b.receivedAt ?? b.createdAt ?? "").localeCompare(a.receivedAt ?? a.createdAt ?? ""),
      ),
    [records, search, type, period, periodValue],
  );
  const pageSize = 20;
  const pageCount = Math.ceil(rows.length / pageSize);
  const pageRows = rows.slice((page - 1) * pageSize, page * pageSize);
  const total = rows.reduce((sum, record) => sum + Number(record.amount), 0);
  const monthTotal = rows
    .filter((record) => {
      const receivedAt = record.receivedAt ?? record.createdAt;
      if (!receivedAt) return false;
      const date = new Date(receivedAt);
      const now = new Date();
      return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
    })
    .reduce((sum, record) => sum + Number(record.amount), 0);
  const uniqueDonors = new Set(rows.map((record) => record.donorName.trim().toLocaleLowerCase())).size;
  const mutationError =
    createDonation.error ?? updateDonation.error ?? removeDonation.error;

  const openForm = (record?: Donation) => {
    setEditing(record ?? null);
    setFormError("");
    setOpen(true);
  };
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const receivedAt = String(formData.get("receivedAt") ?? "");
    const input = {
      donorName: String(formData.get("donorName") ?? ""),
      donorPhone: String(formData.get("donorPhone") ?? "").trim() || null,
      receiptBookNumber:
        String(formData.get("receiptBookNumber") ?? "").trim() || null,
      amount: formData.get("amount"),
      donationType: formData.get("donationType"),
      paymentMethod: formData.get("paymentMethod"),
      receivedAt: receivedAt ? new Date(receivedAt).toISOString() : undefined,
      remarks: String(formData.get("remarks") ?? "").trim() || null,
    };
    const onSuccess = () => setOpen(false);
    if (editing) {
      const result = donationUpdateSchema.safeParse(input);
      if (!result.success) {
        setFormError(result.error.issues[0]?.message ?? "তথ্য যাচাই করুন।");
        return;
      }
      updateDonation.mutate(
        { id: editing.id, data: result.data },
        { onSuccess },
      );
    } else {
      const result = donationCreateSchema.safeParse(input);
      if (!result.success) {
        setFormError(result.error.issues[0]?.message ?? "তথ্য যাচাই করুন।");
        return;
      }
      createDonation.mutate(result.data, { onSuccess });
    }
  };

  return (
    <>
      <section className="mb-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
        <FinanceMetric title="মোট অনুদান" value={formatTaka(total)} detail="নির্বাচিত ফিল্টারের মোট" icon={HandCoins} />
        <FinanceMetric title="এই মাসে প্রাপ্ত" value={formatTaka(monthTotal)} detail="চলতি মাসের অনুদান" icon={Landmark} />
        <FinanceMetric title="দাতা" value={uniqueDonors.toLocaleString("bn-BD")} detail="লোড করা রেকর্ডে অনন্য দাতা" icon={UsersRound} />
      </section>

      <Card className="mb-3 rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
        <CardContent className="grid gap-2 p-3 sm:grid-cols-2 lg:grid-cols-[minmax(220px,1fr)_170px_140px_minmax(150px,170px)_auto_auto_auto] sm:p-4">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="দাতা বা ফোন খুঁজুন" aria-label="অনুদান খুঁজুন" className="h-9 bg-white pl-9 text-xs" />
          </div>
          <Select value={type} onValueChange={(value) => { setType(value ?? "all"); setPage(1); }}>
            <SelectTrigger className="h-9 bg-white text-xs"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">সকল অনুদান</SelectItem>
              {Object.entries(donationLabels).map(([key, label]) => <SelectItem key={key} value={key}>{label}</SelectItem>)}
            </SelectContent>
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
              ariaLabel="অনুদানের মাস"
            />
          ) : period !== "all" ? (
            <Input
              type={period === "year" ? "number" : "date"}
              min={period === "year" ? "1900" : undefined}
              max={period === "year" ? "2200" : undefined}
              value={periodValue}
              onChange={(event) => { setPeriodValue(event.target.value); setPage(1); }}
              aria-label={period === "date" ? "অনুদানের তারিখ" : "অনুদানের বছর"}
              className="h-9 bg-white text-xs"
            />
          ) : <div />}
          <Button permissionAction="create" className="h-9 text-xs" onClick={() => openForm()}><Plus /> নতুন অনুদান</Button>
          <Button variant="outline" className="h-9 text-xs" onClick={() => exportCsv("donations.csv", ["তারিখ", "দাতা", "ধরন", "মাধ্যম", "পরিমাণ", "ফোন", "মন্তব্য"], rows.map((row) => [(row.receivedAt ?? row.createdAt ?? "").slice(0, 10), row.donorName, donationLabels[row.donationType], paymentLabels[row.paymentMethod] ?? row.paymentMethod, Number(row.amount), row.donorPhone ?? "", row.remarks ?? ""]))}><Download /> Export CSV</Button>
          <Button variant="outline" className="h-9 text-xs" onClick={() => printReport("অনুদানের হিসাব", ["তারিখ", "দাতা", "ধরন", "মাধ্যম", "পরিমাণ", "ফোন", "মন্তব্য"], rows.map((row) => [(row.receivedAt ?? row.createdAt ?? "").slice(0, 10), row.donorName, donationLabels[row.donationType], paymentLabels[row.paymentMethod] ?? row.paymentMethod, formatTaka(Number(row.amount)), row.donorPhone ?? "", row.remarks ?? ""]))}><Printer /> প্রিন্ট</Button>
        </CardContent>
      </Card>

      {donations.isError && <div className="mb-3"><FinanceNotice error message={getApiErrorMessage(donations.error)} /></div>}
      {mutationError && <div className="mb-3"><FinanceNotice error message={getApiErrorMessage(mutationError)} /></div>}

      <FinanceTableFrame title="অনুদানের হিসাব" description="অনুদানের ধরন, দাতা ও প্রাপ্তির বিবরণ" count={rows.length}>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader><TableRow>
              <TableHead>তারিখ</TableHead><TableHead>দাতা</TableHead><TableHead>রশিদ বই নং</TableHead><TableHead>ধরন</TableHead><TableHead>মাধ্যম</TableHead><TableHead className="text-right">পরিমাণ</TableHead><TableHead>মন্তব্য</TableHead><TableHead className="text-right">অ্যাকশন</TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {donations.isPending ? <TableRow><TableCell colSpan={8}><EmptyFinanceRows>অনুদানের তথ্য লোড হচ্ছে…</EmptyFinanceRows></TableCell></TableRow> :
                pageRows.length === 0 ? <TableRow><TableCell colSpan={8}><EmptyFinanceRows>কোনো অনুদানের রেকর্ড পাওয়া যায়নি।</EmptyFinanceRows></TableCell></TableRow> :
                pageRows.map((row) => <TableRow key={row.id}>
                  <TableCell className="whitespace-nowrap text-xs">{formatDonationDate(row.receivedAt ?? row.createdAt)}</TableCell>
                  <TableCell className="min-w-36"><span className="block text-xs font-semibold">{row.donorName}</span><span className="text-[10px] text-muted-foreground">{row.donorPhone || "ফোন দেওয়া হয়নি"}</span></TableCell>
                  <TableCell className="text-xs">{row.receiptBookNumber || "—"}</TableCell>
                  <TableCell><span className="rounded-full bg-emerald-100 px-2 py-1 text-[10px]">{donationLabels[row.donationType]}</span></TableCell>
                  <TableCell className="text-xs">{paymentLabels[row.paymentMethod] ?? row.paymentMethod}</TableCell>
                  <TableCell className="whitespace-nowrap text-right text-xs font-bold">{formatTaka(Number(row.amount))}</TableCell>
                  <TableCell className="max-w-44 truncate text-xs text-muted-foreground">{row.remarks || "—"}</TableCell>
                  <TableCell>
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          printReceipt({
                            title: "অনুদান গ্রহণের রশিদ",
                            receiptNumber: row.id.slice(0, 8).toUpperCase(),
                            receivedAt: formatDonationDate(
                              row.receivedAt ?? row.createdAt,
                            ),
                            payerLabel: "দাতা",
                            payerName: row.donorName,
                            payerContact: row.donorPhone,
                            details: [
                              {
                                label: "অনুদানের ধরন",
                                value: donationLabels[row.donationType],
                              },
                            ],
                            amount: formatTaka(Number(row.amount)),
                            paymentMethod:
                              paymentLabels[row.paymentMethod] ??
                              row.paymentMethod,
                            remarks: row.remarks,
                          })
                        }
                      >
                        <Printer /> রশিদ
                      </Button>
                      <RecordActions title="অনুদান" onEdit={() => openForm(row)} onDelete={() => setDeletingId(row.id)} deleteOpen={deletingId === row.id} onDeleteOpenChange={(value) => !value && setDeletingId(null)} deleting={removeDonation.isPending} onConfirmDelete={() => removeDonation.mutate(row.id, { onSuccess: () => setDeletingId(null) })} />
                    </div>
                  </TableCell>
                </TableRow>)}
            </TableBody>
          </Table>
        </div>
        <FinancePagination
          page={page}
          pageCount={pageCount}
          onChange={setPage}
          disabled={donations.isPending}
        />
      </FinanceTableFrame>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent className="overflow-y-auto sm:max-w-lg">
          <SheetHeader>
            <SheetTitle>{editing ? "অনুদান সম্পাদনা" : "নতুন অনুদান নথিভুক্ত"}</SheetTitle>
            <SheetDescription>অনুদানের তথ্য পূরণ করে সংরক্ষণ করুন।</SheetDescription>
          </SheetHeader>
          <form key={editing?.id ?? "new"} onSubmit={submit} className="space-y-3 px-4 pb-5">
            <label className="block space-y-1 text-xs">দাতার নাম<Input name="donorName" required defaultValue={editing?.donorName} className="bg-white" /></label>
            <label className="block space-y-1 text-xs">ফোন নম্বর<Input name="donorPhone" type="tel" defaultValue={editing?.donorPhone ?? ""} className="bg-white" /></label>
            <label className="block space-y-1 text-xs">রশিদ বই নম্বর (ঐচ্ছিক)<Input name="receiptBookNumber" defaultValue={editing?.receiptBookNumber ?? ""} className="bg-white" /></label>
            <label className="block space-y-1 text-xs">পরিমাণ (টাকা)<Input name="amount" type="number" min="0.01" step="0.01" required defaultValue={editing?.amount} className="bg-white" /></label>
            <label className="block space-y-1 text-xs">অনুদানের ধরন
              <select name="donationType" required defaultValue={editing?.donationType ?? "general"} className="h-9 w-full rounded-md border border-input bg-white px-2 text-xs">
                {[
                  ...donationInputTypes,
                  ...(editing?.donationType === "member_fee" ? ["member_fee" as const] : []),
                ].map((key) => (
                  <option key={key} value={key}>
                    {key === "member_fee"
                      ? "সদস্য ফি (পুরোনো রেকর্ড)"
                      : donationLabels[key]}
                  </option>
                ))}
              </select>
            </label>
            <label className="block space-y-1 text-xs">প্রদানের মাধ্যম
              <select name="paymentMethod" required defaultValue={editing?.paymentMethod ?? "cash"} className="h-9 w-full rounded-md border border-input bg-white px-2 text-xs">
                {paymentOptions.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
              </select>
            </label>
            <label className="block space-y-1 text-xs">প্রাপ্তির তারিখ ও সময়<Input name="receivedAt" type="datetime-local" defaultValue={localDateTime(editing?.receivedAt)} className="bg-white" /></label>
            <label className="block space-y-1 text-xs">মন্তব্য<textarea name="remarks" rows={3} defaultValue={editing?.remarks ?? ""} className="w-full rounded-md border border-input bg-white px-2 py-2 text-xs" /></label>
            {formError && <FinanceNotice error message={formError} />}
            {(createDonation.error ?? updateDonation.error) && <FinanceNotice error message={getApiErrorMessage(createDonation.error ?? updateDonation.error)} />}
            {(createDonation.isPending || updateDonation.isPending) && <FinanceNotice message="তথ্য সংরক্ষণ হচ্ছে…" />}
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>বাতিল</Button>
              <Button permissionAction={editing ? "update" : "create"} type="submit" disabled={createDonation.isPending || updateDonation.isPending}>{editing ? "হালনাগাদ" : "সংরক্ষণ"}</Button>
            </div>
          </form>
        </SheetContent>
      </Sheet>
    </>
  );
}
