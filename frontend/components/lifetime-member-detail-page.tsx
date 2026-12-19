"use client";

import Link from "next/link";
import { ArrowLeft, HandCoins, Printer } from "lucide-react";
import {
  AcademicMetric,
  bnNumber,
  formatDate,
} from "@/components/academic-ui";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  useLifetimeMemberCollections,
  useLifetimeMembers,
} from "@/hooks/api-hooks";
import { getApiErrorMessage } from "@/server/api-client";
import { printReceipt } from "@/lib/report-export";
import type {
  LifetimeMemberCollectionRecord,
} from "@/validators/lifetime-member";

const currency = new Intl.NumberFormat("bn-BD", {
  style: "currency",
  currency: "BDT",
  maximumFractionDigits: 2,
});
const monthFormat = new Intl.DateTimeFormat("bn-BD", { month: "long" });
const monthName = (month: string) =>
  `${monthFormat.format(new Date(`${month}-01T00:00:00`))} ${bnNumber.format(Number(month.slice(0, 4)))}`;
const paymentLabels: Record<string, string> = {
  cash: "নগদ",
  bkash: "বিকাশ",
  nagad: "নগদ (Nagad)",
  bank: "ব্যাংক",
};

function printCollectionInvoice(collection: LifetimeMemberCollectionRecord) {
  printReceipt({
    title: "আজীবন সদস্য চাঁদা গ্রহণের রশিদ",
    receiptNumber: collection.invoiceNumber,
    receivedAt: formatDate(collection.receivedAt),
    payerLabel: "সদস্য",
    payerName: collection.member.name,
    payerContact: collection.member.mobile,
    details: [
      { label: "সদস্য নম্বর", value: collection.member.memberNumber },
      {
        label: "যে মাসগুলোর চাঁদা",
        value: collection.contributions.map(({ month }) => monthName(month)).join(", "),
      },
      {
        label: "মাস সংখ্যা",
        value: bnNumber.format(collection.contributions.length),
      },
    ],
    amount: currency.format(collection.totalAmount),
    paymentMethod: paymentLabels[collection.paymentMethod] ?? collection.paymentMethod,
    remarks: collection.remarks,
  });
}

export function LifetimeMemberDetailPage({ id }: { id: string }) {
  const membersQuery = useLifetimeMembers();
  const collectionsQuery = useLifetimeMemberCollections();
  const member = membersQuery.data?.find((item) => item.id === id);
  const collections = (collectionsQuery.data ?? [])
    .filter((collection) => collection.memberId === id)
    .slice(0, 10);
  const error = membersQuery.error ?? collectionsQuery.error;

  if (membersQuery.isPending || collectionsQuery.isPending) {
    return (
      <div className="grid min-h-[45vh] place-items-center text-sm text-muted-foreground">
        সদস্যের লেনদেন লোড হচ্ছে…
      </div>
    );
  }

  if (error || !member) {
    return (
      <Card className="rounded-lg border-0 shadow-none ring-1 ring-rose-900/10">
        <CardContent className="flex flex-col items-center gap-3 p-8 text-center">
          <p className="text-sm font-semibold text-destructive">
            {error ? getApiErrorMessage(error) : "সদস্য পাওয়া যায়নি"}
          </p>
          <Button variant="outline" render={<Link href="/lifetime-members" />}>
            <ArrowLeft /> সদস্য তালিকায় ফিরুন
          </Button>
        </CardContent>
      </Card>
    );
  }

  const totalCollected = collectionsQuery.data
    ?.filter((collection) => collection.memberId === id)
    .reduce((sum, collection) => sum + collection.totalAmount, 0) ?? 0;

  return (
    <div className="space-y-3">
      <Button
        variant="ghost"
        size="sm"
        className="h-8 text-xs"
        render={<Link href="/lifetime-members" />}
      >
        <ArrowLeft /> সদস্য তালিকা
      </Button>

      <Card className="overflow-hidden rounded-lg border-0 bg-linear-to-r from-[#d8f6e5] to-[#f7fffa] shadow-none ring-1 ring-emerald-900/5">
        <CardContent className="flex flex-wrap items-center justify-between gap-4 p-4 sm:p-5">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-bold text-emerald-950">{member.name}</h2>
              <Badge className="border-0 bg-emerald-100 text-emerald-900">
                {member.memberType === "ansari" ? "আনসারী" : "বদরী"}
              </Badge>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              সদস্য নম্বর: {member.memberNumber} · মোবাইল: {member.mobile}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <AcademicMetric
              title="সর্বমোট সংগ্রহ"
              value={currency.format(totalCollected)}
              detail="লেনদেনের মোট"
              icon={HandCoins}
              tone="blue"
            />
            <AcademicMetric
              title="মোট লেনদেন"
              value={bnNumber.format(
                collectionsQuery.data?.filter(
                  (collection) => collection.memberId === id,
                ).length ?? 0,
              )}
              detail="সংরক্ষিত collection"
              icon={HandCoins}
            />
          </div>
        </CardContent>
      </Card>

      <Card className="rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
        <CardHeader className="px-4 py-3">
          <CardTitle className="text-sm">সাম্প্রতিক চাঁদা লেনদেন</CardTitle>
          <p className="text-[10px] text-muted-foreground">
            সর্বশেষ ১০টি collection transaction
          </p>
        </CardHeader>
        <CardContent className="px-3 pb-3 sm:px-4">
          {collections.length === 0 ? (
            <div className="rounded-md bg-emerald-50 px-3 py-8 text-center text-xs text-muted-foreground">
              এই সদস্যের কোনো চাঁদা লেনদেন নেই।
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>তারিখ / Invoice</TableHead>
                    <TableHead>পরিশোধিত মাস</TableHead>
                    <TableHead>মাধ্যম</TableHead>
                    <TableHead className="text-right">মোট টাকা</TableHead>
                    <TableHead className="text-right">রশিদ</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {collections.map((collection) => (
                    <TableRow key={collection.id}>
                      <TableCell className="min-w-44">
                        <span className="block text-xs">
                          {formatDate(collection.receivedAt)}
                        </span>
                        <span className="font-mono text-[10px] text-muted-foreground">
                          {collection.invoiceNumber}
                        </span>
                      </TableCell>
                      <TableCell className="min-w-40 text-xs">
                        {collection.contributions
                          .map(({ month }) => monthName(month))
                          .join(", ")}
                      </TableCell>
                      <TableCell className="text-xs">
                        {paymentLabels[collection.paymentMethod] ??
                          collection.paymentMethod}
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-right text-xs font-bold">
                        {currency.format(collection.totalAmount)}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => printCollectionInvoice(collection)}
                        >
                          <Printer /> রশিদ
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
