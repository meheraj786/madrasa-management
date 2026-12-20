"use client";

import Link from "next/link";
import { useMemo, useState, type FormEvent } from "react";
import {
  HandCoins,
  Plus,
  Search,
  UsersRound,
} from "lucide-react";
import {
  AcademicMetric,
  AcademicNotice,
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
  lifetimeMemberHooks,
  useLifetimeMemberCollections,
  useLifetimeMembers,
} from "@/hooks/api-hooks";
import { getApiErrorMessage } from "@/server/api-client";
import { printReceipt } from "@/lib/report-export";
import {
  lifetimeMemberCollectionSchema,
  lifetimeMemberCreateSchema,
  type LifetimeMemberCollectionRecord,
  type LifetimeMemberRecord,
} from "@/validators/lifetime-member";

const memberTypes = {
  ansari: "আনসারী",
  badri: "বদরী",
} as const;
const frequencies = {
  monthly: "মাসিক",
  yearly: "বার্ষিক",
} as const;
const paymentMethods = [
  ["cash", "নগদ"],
  ["bkash", "বিকাশ"],
  ["nagad", "নগদ (Nagad)"],
  ["bank", "ব্যাংক"],
] as const;
const paymentMethodLabels: Record<string, string> =
  Object.fromEntries(paymentMethods);
const emptyMembers: LifetimeMemberRecord[] = [];
const emptyCollections: LifetimeMemberCollectionRecord[] = [];
const currency = new Intl.NumberFormat("bn-BD", {
  style: "currency",
  currency: "BDT",
  maximumFractionDigits: 2,
});
const monthFormat = new Intl.DateTimeFormat("bn-BD", { month: "long" });
const monthName = (month: string) =>
  monthFormat.format(new Date(`${month}-01T00:00:00`));
const currentMonth = localDate().slice(0, 7);
const currentYear = Number(currentMonth.slice(0, 4));

const monthKey = (year: number, month: number) =>
  `${year}-${String(month).padStart(2, "0")}`;
const monthlyDue = (annualMinimum: number, month: string) => {
  const cents = Math.round(annualMinimum * 100);
  const baseCents = Math.floor(cents / 12);
  const remainderCents = cents % 12;
  const monthIndex = Number(month.slice(5, 7)) - 1;
  return (baseCents + (monthIndex < remainderCents ? 1 : 0)) / 100;
};
const dueMonths = (member: LifetimeMemberRecord, year: number) => {
  const joinYear = Number(member.joiningDate.slice(0, 4));
  if (year < joinYear || year > currentYear + 1) return [];
  const joinMonth = Number(member.joiningDate.slice(5, 7));
  const firstMonth =
    year === joinYear && !member.countFromJanuary ? joinMonth : 1;
  const lastMonth =
    year === currentYear
      ? Number(currentMonth.slice(5, 7))
      : 12;
  const paidMonths = new Set(
    member.contributions.map((contribution) => contribution.month),
  );
  return Array.from(
    { length: Math.max(0, lastMonth - firstMonth + 1) },
    (_, index) => monthKey(year, firstMonth + index),
  ).map((month) => ({
    month,
    amount: monthlyDue(member.annualMinimum, month),
    paid: paidMonths.has(month),
    isAdvance: month > currentMonth,
  }));
};

function Field({
  label,
  name,
  defaultValue,
  type = "text",
  required = false,
  min,
  step,
}: {
  label: string;
  name: string;
  defaultValue?: string | number;
  type?: string;
  required?: boolean;
  min?: string;
  step?: string;
}) {
  return (
    <label className="block space-y-1 text-xs">
      {label}
      <Input
        name={name}
        type={type}
        required={required}
        min={min}
        step={step}
        defaultValue={defaultValue}
        className="bg-white"
      />
    </label>
  );
}

export function LifetimeMembersPage() {
  const membersQuery = useLifetimeMembers();
  const collectionsQuery = useLifetimeMemberCollections();
  const createMember = lifetimeMemberHooks.useCreate();
  const updateMember = lifetimeMemberHooks.useUpdate();
  const deleteMember = lifetimeMemberHooks.useDelete();
  const collectPayment = lifetimeMemberHooks.useCollect();
  const [search, setSearch] = useState("");
  const [memberTypeFilter, setMemberTypeFilter] = useState("all");
  const [year, setYear] = useState(String(currentYear));
  const [duesOnly, setDuesOnly] = useState(false);
  const [memberFormOpen, setMemberFormOpen] = useState(false);
  const [editingMember, setEditingMember] =
    useState<LifetimeMemberRecord | null>(null);
  const [memberFormError, setMemberFormError] = useState("");
  const [collectingMember, setCollectingMember] =
    useState<LifetimeMemberRecord | null>(null);
  const [collectionYear, setCollectionYear] = useState(String(currentYear));
  const [selectedMonths, setSelectedMonths] = useState<string[]>([]);
  const [collectionAmount, setCollectionAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [collectionRemarks, setCollectionRemarks] = useState("");
  const [collectionError, setCollectionError] = useState("");

  const members = membersQuery.data ?? emptyMembers;
  const collections = collectionsQuery.data ?? emptyCollections;
  const years = useMemo(() => {
    const latestYear = currentYear + 1;
    const earliestYear = members.reduce(
      (earliest, member) =>
        Math.min(earliest, Number(member.joiningDate.slice(0, 4))),
      currentYear,
    );
    return Array.from(
      { length: Math.min(Math.max(latestYear - earliestYear + 1, 1), 130) },
      (_, index) => String(latestYear - index),
    );
  }, [members]);
  const selectedYear = Number(year);
  const filteredMembers = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return members.filter((member) => {
      const searchable = [
        member.memberNumber,
        member.name,
        member.fatherOrHusband,
        member.mobile,
        member.email ?? "",
        member.occupation,
        member.referrerName ?? "",
        member.referrerPhone ?? "",
      ]
        .join(" ")
        .toLocaleLowerCase();
      const dues = dueMonths(member, selectedYear);
      return (
        (!query || searchable.includes(query)) &&
        (memberTypeFilter === "all" || member.memberType === memberTypeFilter) &&
        (
          !duesOnly ||
          dues.some((due) => !due.paid && !due.isAdvance)
        )
      );
    });
  }, [members, search, memberTypeFilter, selectedYear, duesOnly]);
  const filteredCollections = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return collections.filter((collection) => {
      const receivedYear = collection.receivedAt.slice(0, 4);
      const searchable = [
        collection.invoiceNumber,
        collection.member.memberNumber,
        collection.member.name,
        collection.member.mobile,
      ]
        .join(" ")
        .toLocaleLowerCase();
      return receivedYear === year && (!query || searchable.includes(query));
    });
  }, [collections, search, year]);

  const yearRows = members.flatMap((member) =>
    dueMonths(member, selectedYear).map((due) => ({ member, due })),
  );
  const yearDueTotal = yearRows.reduce((sum, row) => sum + row.due.amount, 0);
  const outstandingRows = yearRows.filter(
    (row) => !row.due.paid && !row.due.isAdvance,
  );
  const outstandingTotal = outstandingRows.reduce(
    (sum, row) => sum + row.due.amount,
    0,
  );
  const collectedTotal =
    members.reduce(
      (sum, member) =>
        sum +
        member.contributions
          .filter(
            (contribution) =>
              !contribution.collectionId &&
              contribution.month.startsWith(`${year}-`),
          )
          .reduce(
            (subtotal, contribution) =>
              subtotal + (contribution.amount ?? 0),
            0,
          ),
      0,
    ) +
    collections
      .filter((collection) => collection.receivedAt.startsWith(`${year}-`))
      .reduce((sum, collection) => sum + collection.totalAmount, 0);
  const collectionMonths = collectingMember
    ? dueMonths(collectingMember, Number(collectionYear)).filter((due) => !due.paid)
    : [];
  const selectedTotal = Number(collectionAmount) || 0;
  const error =
    membersQuery.error ??
    collectionsQuery.error ??
    createMember.error ??
    updateMember.error ??
    deleteMember.error ??
    collectPayment.error;

  const openMemberForm = (member?: LifetimeMemberRecord) => {
    setEditingMember(member ?? null);
    setMemberFormError("");
    setMemberFormOpen(true);
  };
  const submitMember = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const input = {
      memberNumber: data.get("memberNumber"),
      name: data.get("name"),
      age: data.get("age"),
      fatherOrHusband: data.get("fatherOrHusband"),
      occupation: data.get("occupation"),
      mobile: data.get("mobile"),
      email: String(data.get("email") ?? "").trim() || null,
      permanentAddress: data.get("permanentAddress"),
      presentAddress: String(data.get("presentAddress") ?? "").trim() || null,
      memberType: data.get("memberType"),
      annualMinimum: data.get("annualMinimum"),
      paymentFrequency: data.get("paymentFrequency"),
      joiningDate: data.get("joiningDate"),
      countFromJanuary: data.get("countFromJanuary") === "on",
      referrerName: String(data.get("referrerName") ?? "").trim() || null,
      referrerPhone: String(data.get("referrerPhone") ?? "").trim() || null,
    };
    const parsed = lifetimeMemberCreateSchema.safeParse(input);
    if (!parsed.success) {
      setMemberFormError(
        parsed.error.issues[0]?.message ?? "সদস্যের তথ্য যাচাই করুন।",
      );
      return;
    }
    const onSuccess = () => setMemberFormOpen(false);
    if (editingMember) {
      updateMember.mutate(
        { id: editingMember.id, data: parsed.data },
        { onSuccess },
      );
    } else {
      createMember.mutate(parsed.data, { onSuccess });
    }
  };
  const openCollection = (member: LifetimeMemberRecord) => {
    setCollectingMember(member);
    setCollectionYear(String(selectedYear));
    setCollectionAmount("");
    const unpaidMonths = dueMonths(member, selectedYear).filter(
      (due) => !due.paid,
    );
    setSelectedMonths(
      member.paymentFrequency === "yearly"
        ? unpaidMonths.map((due) => due.month)
        : [
            (
              unpaidMonths.find((due) => due.month === currentMonth) ??
              unpaidMonths[0]
            )?.month,
          ].filter((month): month is string => Boolean(month)),
    );
    setPaymentMethod("cash");
    setCollectionRemarks("");
    setCollectionError("");
  };
  const submitCollection = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!collectingMember) return;
    const data = new FormData(event.currentTarget);
    const parsed = lifetimeMemberCollectionSchema.safeParse({
      memberId: collectingMember.id,
      months: selectedMonths,
      totalAmount: data.get("totalAmount"),
      receivedAt: data.get("receivedAt"),
      paymentMethod: data.get("paymentMethod"),
      remarks: String(data.get("remarks") ?? "").trim() || null,
    });
    if (!parsed.success) {
      setCollectionError(
        parsed.error.issues[0]?.message ?? "অনুদানের তথ্য যাচাই করুন।",
      );
      return;
    }
    collectPayment.mutate(parsed.data, {
      onSuccess: () => setCollectingMember(null),
    });
  };
  const printCollectionInvoice = (
    collection: LifetimeMemberCollectionRecord,
  ) => {
    printReceipt({
      title: "আজীবন সদস্য চাঁদা গ্রহণের রশিদ",
      receiptNumber: collection.invoiceNumber,
      receivedAt: formatDate(collection.receivedAt),
      payerLabel: "সদস্য",
      payerName: collection.member.name,
      payerContact: collection.member.mobile,
      details: [
        {
          label: "সদস্য নম্বর",
          value: collection.member.memberNumber,
        },
        {
          label: "যে মাসগুলোর চাঁদা",
          value: collection.contributions
            .map((contribution) => monthName(contribution.month))
            .join(", "),
        },
        {
          label: "মাস সংখ্যা",
          value: bnNumber.format(collection.contributions.length),
        },
      ],
      amount: currency.format(collection.totalAmount),
      paymentMethod:
        paymentMethodLabels[collection.paymentMethod] ??
        collection.paymentMethod,
      remarks: collection.remarks,
    });
  };

  return (
    <>
      <section className="mb-3 grid grid-cols-2 gap-2 xl:grid-cols-4">
        <AcademicMetric
          title="আজীবন সদস্য"
          value={bnNumber.format(members.length)}
          detail="নিবন্ধিত সদস্য"
          icon={UsersRound}
        />
        <AcademicMetric
          title={`${year} সালের নির্ধারিত চাঁদা`}
          value={currency.format(yearDueTotal)}
          detail="নির্বাচিত বছরের মাসিক due"
          icon={HandCoins}
          tone="blue"
        />
        <AcademicMetric
          title="বকেয়া চাঁদা"
          value={currency.format(outstandingTotal)}
          detail={`${bnNumber.format(outstandingRows.length)} মাস বকেয়া`}
          icon={HandCoins}
          tone="amber"
        />
        <AcademicMetric
          title="সংগৃহীত চাঁদা"
          value={currency.format(collectedTotal)}
          detail={`${year} সালে রেকর্ডকৃত`}
          icon={HandCoins}
        />
      </section>

      <Card className="mb-3 rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
        <CardContent className="grid gap-2 p-3 sm:grid-cols-[minmax(220px,1fr)_170px_140px_auto_auto] sm:p-4">
          <label className="relative block">
            <span className="sr-only">সদস্য খুঁজুন</span>
            <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="নাম, সদস্য নম্বর বা মোবাইল দিয়ে খুঁজুন"
              className="h-9 bg-white pl-9 text-xs"
            />
          </label>
          <Select value={memberTypeFilter} onValueChange={(value) => setMemberTypeFilter(value ?? "all")}>
            <SelectTrigger className="h-9 bg-white text-xs"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">সকল সদস্য ধরন</SelectItem>
              <SelectItem value="ansari">আনসারী</SelectItem>
              <SelectItem value="badri">বদরী</SelectItem>
            </SelectContent>
          </Select>
          <Select value={year} onValueChange={(value) => setYear(value ?? String(currentYear))}>
            <SelectTrigger className="h-9 bg-white text-xs"><SelectValue /></SelectTrigger>
            <SelectContent>{years.map((value) => <SelectItem key={value} value={value}>{bnNumber.format(Number(value))} সাল{Number(value) > currentYear ? " (আগাম)" : ""}</SelectItem>)}</SelectContent>
          </Select>
          <label className="flex items-center justify-center gap-2 rounded-md border bg-white px-3 text-xs">
            <input type="checkbox" checked={duesOnly} onChange={(event) => setDuesOnly(event.target.checked)} className="size-4 accent-emerald-700" />
            শুধু বকেয়া
          </label>
          <Button className="h-9 text-xs" onClick={() => openMemberForm()}>
            <Plus /> নতুন সদস্য
          </Button>
        </CardContent>
      </Card>

      {error && (
        <div className="mb-3">
          <AcademicNotice error>
            {getApiErrorMessage(error)}
          </AcademicNotice>
        </div>
      )}

      <Card className="rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
        <CardHeader className="px-4 py-3">
          <CardTitle className="text-sm">আজীবন সদস্য তালিকা</CardTitle>
          <p className="text-[10px] text-muted-foreground">
            {bnNumber.format(filteredMembers.length)} জন · {bnNumber.format(selectedYear)} সালের due ও পরিশোধ
          </p>
        </CardHeader>
        <CardContent className="px-3 pb-3 sm:px-4">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>সদস্য নম্বর / নাম</TableHead>
                  <TableHead>ধরন / যোগাযোগ</TableHead>
                  <TableHead>বার্ষিক minimum</TableHead>
                  <TableHead>চাঁদা পদ্ধতি</TableHead>
                  <TableHead>{year} সালের due / আগাম</TableHead>
                  <TableHead>অ্যাকশন</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {membersQuery.isPending ? (
                  <TableRow><TableCell colSpan={6} className="h-24 text-center text-xs text-muted-foreground">সদস্য তালিকা লোড হচ্ছে…</TableCell></TableRow>
                ) : filteredMembers.length === 0 ? (
                  <TableRow><TableCell colSpan={6} className="h-24 text-center text-xs text-muted-foreground">কোনো সদস্য পাওয়া যায়নি।</TableCell></TableRow>
                ) : filteredMembers.map((member) => {
                  const dues = dueMonths(member, selectedYear);
                  const unpaid = dues.filter((due) => !due.paid);
                  const outstandingDues = unpaid.filter((due) => !due.isAdvance);
                  const advanceMonths = unpaid.filter((due) => due.isAdvance);
                  const outstanding = outstandingDues.reduce((sum, due) => sum + due.amount, 0);
                  return (
                    <TableRow key={member.id}>
                      <TableCell className="min-w-40">
                        <Link
                          href={`/lifetime-members/${member.id}`}
                          className="block text-xs font-bold hover:text-primary hover:underline"
                        >
                          {member.name}
                        </Link>
                        <span className="text-[10px] text-muted-foreground">{member.memberNumber} · {member.age} বছর</span>
                      </TableCell>
                      <TableCell className="min-w-36">
                        <span className="block text-xs">{memberTypes[member.memberType]}</span>
                        <span className="text-[10px] text-muted-foreground">{member.mobile}</span>
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-xs">
                        {currency.format(member.annualMinimum)}
                        <span className="block text-[10px] text-muted-foreground">
                          মাসিক {currency.format(member.annualMinimum / 12)}
                        </span>
                      </TableCell>
                      <TableCell className="text-xs">
                        {frequencies[member.paymentFrequency]}
                        <span className="block text-[10px] text-muted-foreground">
                          যোগদান {formatDate(member.joiningDate)}
                        </span>
                      </TableCell>
                      <TableCell className="min-w-32">
                        {outstandingDues.length ? (
                          <span className="block text-xs font-semibold text-red-700">
                            বকেয়া {bnNumber.format(outstandingDues.length)} মাস · {currency.format(outstanding)}
                          </span>
                        ) : advanceMonths.length ? (
                          <span className="block text-xs font-semibold text-blue-700">
                            আগাম পরিশোধযোগ্য {bnNumber.format(advanceMonths.length)} মাস
                          </span>
                        ) : (
                          <span className="block text-xs font-semibold text-emerald-800">বকেয়া নেই</span>
                        )}
                        <span className="text-[10px] text-muted-foreground">
                          পরিশোধ {bnNumber.format(dues.filter((due) => due.paid).length)} / {bnNumber.format(dues.length)} মাস
                        </span>
                        <div className="mt-1 flex max-w-56 flex-wrap gap-1">
                          {dues.map((due) => (
                            <span
                              key={due.month}
                              className={`rounded px-1.5 py-0.5 text-[9px] ${
                                due.paid
                                  ? "bg-emerald-100 text-emerald-900"
                                  : due.isAdvance
                                    ? "bg-blue-100 text-blue-900"
                                  : "bg-red-100 font-semibold text-red-800"
                              }`}
                            >
                              {monthName(due.month)}{due.isAdvance ? " · আগাম" : ""}
                            </span>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => openCollection(member)}
                          >
                            <HandCoins /> সংগ্রহ
                          </Button>
                          <AcademicRecordActions
                            label="সদস্য"
                            onEdit={() => openMemberForm(member)}
                            onDelete={() => deleteMember.mutate(member.id)}
                            deleting={deleteMember.isPending}
                          />
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Card className="mt-3 rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
        <CardHeader className="px-4 py-3">
          <CardTitle className="text-sm">চাঁদা সংগ্রহ ও রশিদের ইতিহাস</CardTitle>
          <p className="text-[10px] text-muted-foreground">
            প্রতিটি collection আলাদা transaction ও invoice হিসেবে সংরক্ষিত।
          </p>
        </CardHeader>
        <CardContent className="px-3 pb-3 sm:px-4">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>তারিখ / Invoice</TableHead>
                  <TableHead>সদস্য</TableHead>
                  <TableHead>পরিশোধিত মাস</TableHead>
                  <TableHead>মাধ্যম</TableHead>
                  <TableHead className="text-right">মোট</TableHead>
                  <TableHead className="text-right">রশিদ</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {collectionsQuery.isPending ? (
                  <TableRow>
                    <TableCell colSpan={6} className="h-20 text-center text-xs text-muted-foreground">
                      Collection history লোড হচ্ছে…
                    </TableCell>
                  </TableRow>
                ) : filteredCollections.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="h-20 text-center text-xs text-muted-foreground">
                      এই filter-এ কোনো collection পাওয়া যায়নি।
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredCollections.map((collection) => (
                    <TableRow key={collection.id}>
                      <TableCell className="min-w-48">
                        <span className="block text-xs">{formatDate(collection.receivedAt)}</span>
                        <span className="font-mono text-[10px] text-muted-foreground">{collection.invoiceNumber}</span>
                      </TableCell>
                      <TableCell className="min-w-36">
                        <span className="block text-xs font-semibold">{collection.member.name}</span>
                        <span className="text-[10px] text-muted-foreground">{collection.member.memberNumber}</span>
                      </TableCell>
                      <TableCell className="min-w-36 text-xs">
                        {collection.contributions.map((contribution) => monthName(contribution.month)).join(", ")}
                      </TableCell>
                      <TableCell className="text-xs">
                        {paymentMethodLabels[collection.paymentMethod] ?? collection.paymentMethod}
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-right text-xs font-bold">
                        {currency.format(collection.totalAmount)}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button size="sm" variant="outline" onClick={() => printCollectionInvoice(collection)}>
                          <HandCoins /> রশিদ প্রিন্ট
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Sheet open={memberFormOpen} onOpenChange={setMemberFormOpen}>
        <SheetContent className="overflow-y-auto sm:max-w-2xl">
          <SheetHeader>
            <SheetTitle>{editingMember ? "সদস্য তথ্য সম্পাদনা" : "নতুন আজীবন সদস্য"}</SheetTitle>
            <SheetDescription>সদস্যের পরিচয়, ঠিকানা এবং বার্ষিক minimum চাঁদার তথ্য দিন।</SheetDescription>
          </SheetHeader>
          <form
            key={editingMember?.id ?? "new-lifetime-member"}
            onSubmit={submitMember}
            className="space-y-3 px-4 pb-5"
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="সদস্য নম্বর" name="memberNumber" required defaultValue={editingMember?.memberNumber} />
              <Field label="নাম" name="name" required defaultValue={editingMember?.name} />
              <Field label="বয়স" name="age" type="number" min="1" required defaultValue={editingMember?.age} />
              <Field label="পিতা / স্বামীর নাম" name="fatherOrHusband" required defaultValue={editingMember?.fatherOrHusband} />
              <Field label="পেশা" name="occupation" required defaultValue={editingMember?.occupation} />
              <Field label="মোবাইল" name="mobile" type="tel" required defaultValue={editingMember?.mobile} />
              <Field label="ই-মেইল (ঐচ্ছিক)" name="email" type="email" defaultValue={editingMember?.email ?? ""} />
              <label className="block space-y-1 text-xs">
                সদস্য ধরন
                <select name="memberType" required defaultValue={editingMember?.memberType ?? "ansari"} className="h-9 w-full rounded-md border border-input bg-white px-2 text-xs">
                  <option value="ansari">আনসারী</option>
                  <option value="badri">বদরী</option>
                </select>
              </label>
              <Field label="বার্ষিক minimum চাঁদা" name="annualMinimum" type="number" min="0.01" step="0.01" required defaultValue={editingMember?.annualMinimum} />
              <label className="block space-y-1 text-xs">
                প্রদানের পদ্ধতি
                <select name="paymentFrequency" required defaultValue={editingMember?.paymentFrequency ?? "monthly"} className="h-9 w-full rounded-md border border-input bg-white px-2 text-xs">
                  <option value="monthly">মাসিক</option>
                  <option value="yearly">বার্ষিক</option>
                </select>
              </label>
              <Field label="সদস্য হওয়ার তারিখ" name="joiningDate" type="date" required defaultValue={editingMember?.joiningDate ?? localDate()} />
            </div>
            <p className="rounded-md bg-emerald-50 p-2 text-[10px] text-emerald-900">
              বার্ষিক minimum ১২ মাসে ভাগ হবে; যোগদানের মাস থেকে due শুরু হবে।
            </p>
            <label className="flex items-start gap-2 rounded-md border p-2 text-xs">
              <input
                name="countFromJanuary"
                type="checkbox"
                defaultChecked={editingMember?.countFromJanuary ?? false}
                className="mt-0.5 size-4 accent-emerald-700"
              />
              <span>
                সদস্য হওয়ার বছরটির জানুয়ারি থেকে চাঁদার হিসাব করুন
                <span className="mt-1 block text-[10px] text-muted-foreground">
                  বন্ধ থাকলে সদস্য হওয়ার মাস থেকে হিসাব শুরু হবে।
                </span>
              </span>
            </label>
            <label className="block space-y-1 text-xs">
              স্থায়ী ঠিকানা
              <Textarea name="permanentAddress" required defaultValue={editingMember?.permanentAddress} rows={2} className="bg-white" />
            </label>
            <label className="block space-y-1 text-xs">
              বর্তমান ঠিকানা (ঐচ্ছিক)
              <Textarea name="presentAddress" defaultValue={editingMember?.presentAddress ?? ""} rows={2} className="bg-white" />
            </label>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="রেফারারের নাম (ঐচ্ছিক)" name="referrerName" defaultValue={editingMember?.referrerName ?? ""} />
              <Field label="রেফারারের ফোন (ঐচ্ছিক)" name="referrerPhone" type="tel" defaultValue={editingMember?.referrerPhone ?? ""} />
            </div>
            {memberFormError && <AcademicNotice error>{memberFormError}</AcademicNotice>}
            {(createMember.error ?? updateMember.error) && (
              <AcademicNotice error>{getApiErrorMessage(createMember.error ?? updateMember.error)}</AcademicNotice>
            )}
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setMemberFormOpen(false)}>বাতিল</Button>
              <Button permissionAction={editingMember ? "update" : "create"} type="submit" disabled={createMember.isPending || updateMember.isPending}>
                {editingMember ? "হালনাগাদ" : "সদস্য সংরক্ষণ"}
              </Button>
            </div>
          </form>
        </SheetContent>
      </Sheet>

      <Sheet open={Boolean(collectingMember)} onOpenChange={(open) => !open && setCollectingMember(null)}>
        <SheetContent className="overflow-y-auto sm:max-w-lg">
          <SheetHeader>
            <SheetTitle>আজীবন সদস্য চাঁদা সংগ্রহ</SheetTitle>
            <SheetDescription>
              {collectingMember?.name} · {collectingMember?.memberNumber} · {bnNumber.format(selectedYear)} সাল
            </SheetDescription>
          </SheetHeader>
          <form
            key={collectingMember?.id ?? "collection"}
            onSubmit={submitCollection}
            className="space-y-3 px-4 pb-5"
          >
            <div className="rounded-md bg-emerald-50 p-3 text-xs">
              নির্বাচিত {bnNumber.format(selectedMonths.length)} মাসের জন্য হাতে গ্রহণ করা টাকার পরিমাণ লিখুন।
            </div>
            <label className="block space-y-1 text-xs">
              যে বছরের চাঁদা নিচ্ছেন
              <select
                name="collectionYear"
                value={collectionYear}
                onChange={(event) => {
                  setCollectionYear(event.target.value);
                  setSelectedMonths([]);
                }}
                className="h-9 w-full rounded-md border border-input bg-white px-2 text-xs"
              >
                {years
                  .filter((value) => Number(value) <= currentYear + 1)
                  .map((value) => (
                    <option key={value} value={value}>
                      {bnNumber.format(Number(value))} সাল
                      {Number(value) > currentYear ? " (আগাম)" : ""}
                    </option>
                  ))}
              </select>
            </label>
            <fieldset className="space-y-2">
              <legend className="mb-2 text-xs font-semibold">যে মাসগুলোর চাঁদা নিচ্ছেন সেগুলো নির্বাচন করুন</legend>
              {collectionMonths.length === 0 ? (
                <p className="text-xs text-muted-foreground">এই বছরে কোনো অপরিশোধিত মাস নেই।</p>
              ) : (
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {collectionMonths.map((due) => (
                    <label key={due.month} className="flex items-center gap-2 rounded-md border p-2 text-xs">
                      <input
                        type="checkbox"
                        checked={selectedMonths.includes(due.month)}
                        onChange={(event) =>
                          setSelectedMonths((current) =>
                            event.target.checked
                              ? [...current, due.month].sort()
                              : current.filter((month) => month !== due.month),
                          )
                        }
                        className="size-4 accent-emerald-700"
                      />
                      <span>{monthName(due.month)}{due.isAdvance ? " · আগাম" : ""}</span>
                    </label>
                  ))}
                </div>
              )}
            </fieldset>
            <p className="rounded-md bg-amber-50 p-2 text-xs font-semibold text-amber-900">
              নির্বাচিত {bnNumber.format(selectedMonths.length)} মাস
            </p>
            <label className="block space-y-1 text-xs">
              গ্রহণ করা মোট টাকা
              <Input
                name="totalAmount"
                type="number"
                min="0.01"
                step="0.01"
                required
                value={collectionAmount}
                onChange={(event) => setCollectionAmount(event.target.value)}
                className="bg-white"
              />
            </label>
            <Field label="টাকা গ্রহণের তারিখ" name="receivedAt" type="date" required defaultValue={localDate()} />
            <label className="block space-y-1 text-xs">
              প্রদানের মাধ্যম
              <select name="paymentMethod" value={paymentMethod} onChange={(event) => setPaymentMethod(event.target.value)} className="h-9 w-full rounded-md border border-input bg-white px-2 text-xs">
                {paymentMethods.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </label>
            <label className="block space-y-1 text-xs">
              মন্তব্য (ঐচ্ছিক)
              <Textarea name="remarks" value={collectionRemarks} onChange={(event) => setCollectionRemarks(event.target.value)} rows={2} className="bg-white" />
            </label>
            {collectionError && <AcademicNotice error>{collectionError}</AcademicNotice>}
            {collectPayment.error && <AcademicNotice error>{getApiErrorMessage(collectPayment.error)}</AcademicNotice>}
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setCollectingMember(null)}>বাতিল</Button>
              <Button permissionAction="create" type="submit" disabled={!selectedMonths.length || selectedTotal <= 0 || collectPayment.isPending}>
                {collectPayment.isPending ? "সংরক্ষণ হচ্ছে…" : "চাঁদা গ্রহণ সংরক্ষণ"}
              </Button>
            </div>
          </form>
        </SheetContent>
      </Sheet>
    </>
  );
}
