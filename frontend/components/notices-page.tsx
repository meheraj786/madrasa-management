"use client";

import { useMemo, useState, type FormEvent } from "react";
import {
  Bell,
  Download,
  Megaphone,
  Plus,
  Printer,
  Search,
  UsersRound,
} from "lucide-react";
import { madrasaContent } from "@/content";
import { MonthFilter } from "@/components/month-filter";
import { NoticeEditor } from "@/components/notice-editor";
import { noticeHooks, useAllNotices } from "@/hooks/api-hooks";
import { getApiErrorMessage } from "@/server/api-client";
import { exportCsv, matchesDatePeriod, printNotice, printReport } from "@/lib/report-export";
import { noticeContentText, sanitizeNoticeHtml } from "@/lib/notice-content";
import { noticeCreateSchema, type NoticeCreate } from "@/validators/notice";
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
  AcademicMetric,
  AcademicNotice,
  AcademicPagination,
  AcademicRecordActions,
  bnNumber,
  formatDate,
  localDateTime,
} from "@/components/academic-ui";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type Notice = NoticeCreate & { id: string; createdAt?: string };
type Audience = NoticeCreate["targetAudience"];

const audienceLabels: Record<Audience, string> = {
  all: "সকলের জন্য",
  students: "শিক্ষার্থী",
  teachers: "শিক্ষক",
  staff: "স্টাফ",
  hostel: "আবাসিক",
};
const emptyNotices: Notice[] = [];

export function NoticesPage() {
  const [search, setSearch] = useState("");
  const [audience, setAudience] = useState("all");
  const [activeFilter, setActiveFilter] = useState("all");
  const [period, setPeriod] = useState<"all" | "date" | "month" | "year">("all");
  const [periodValue, setPeriodValue] = useState("");
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Notice | null>(null);
  const [formError, setFormError] = useState("");
  const pageSize = 10;

  const noticesQuery = useAllNotices();
  const createNotice = noticeHooks.useCreate();
  const updateNotice = noticeHooks.useUpdate();
  const deleteNotice = noticeHooks.useDelete();
  const notices = (noticesQuery.data?.data ?? emptyNotices) as Notice[];

  const filtered = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return notices
      .filter((notice) => {
        const searchMatch =
          !query ||
          `${notice.title} ${noticeContentText(notice.content)}`
            .toLocaleLowerCase()
            .includes(query);
        const audienceMatch =
          audience === "all" || notice.targetAudience === audience;
        const statusMatch =
          activeFilter === "all" ||
          (activeFilter === "active" ? notice.isActive !== false : notice.isActive === false);
        const periodMatch = matchesDatePeriod(
          notice.publishedAt ?? notice.createdAt,
          period,
          periodValue,
        );
        return searchMatch && audienceMatch && statusMatch && periodMatch;
      })
      .sort((a, b) => {
        const aDate = new Date(a.publishedAt ?? a.createdAt ?? 0).getTime();
        const bDate = new Date(b.publishedAt ?? b.createdAt ?? 0).getTime();
        return bDate - aDate;
      });
  }, [activeFilter, audience, notices, period, periodValue, search]);
  const pageCount = Math.ceil(filtered.length / pageSize);
  const pageRows = filtered.slice((page - 1) * pageSize, page * pageSize);
  const activeCount = notices.filter((item) => item.isActive !== false).length;
  const currentMonthCount = notices.filter((item) => {
    const value = item.publishedAt ?? item.createdAt;
    if (!value) return false;
    const published = new Date(value);
    const now = new Date();
    return published.getMonth() === now.getMonth() &&
      published.getFullYear() === now.getFullYear();
  }).length;
  const mutationError =
    createNotice.error ?? updateNotice.error ?? deleteNotice.error;
  const reportHeaders = ["শিরোনাম", "বিবরণ", "শ্রোতা", "প্রকাশের তারিখ", "অবস্থা"];
  const reportRows = filtered.map((notice) => [
    notice.title,
    noticeContentText(notice.content),
    audienceLabels[notice.targetAudience],
    (notice.publishedAt ?? notice.createdAt ?? "").slice(0, 10),
    notice.isActive !== false ? "প্রকাশিত" : "খসড়া",
  ]);

  const openForm = (notice?: Notice) => {
    setEditing(notice ?? null);
    setFormError("");
    setOpen(true);
  };
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const publishedAtValue = String(data.get("publishedAt") ?? "");
    const content = sanitizeNoticeHtml(String(data.get("content") ?? ""));
    if (!noticeContentText(content)) {
      setFormError("নোটিশের বিস্তারিত বিবরণ লিখুন।");
      return;
    }
    const parsed = noticeCreateSchema.safeParse({
      title: data.get("title"),
      content,
      targetAudience: data.get("targetAudience"),
      publishedAt: publishedAtValue
        ? new Date(publishedAtValue).toISOString()
        : undefined,
      isActive: data.get("isActive") === "on",
    });
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? "নোটিশের তথ্য যাচাই করুন।");
      return;
    }
    const onSuccess = () => setOpen(false);
    if (editing) {
      updateNotice.mutate(
        { id: editing.id, data: parsed.data },
        { onSuccess },
      );
    } else {
      createNotice.mutate(parsed.data, { onSuccess });
    }
  };

  return (
    <>
      <section className="mb-3 grid grid-cols-2 gap-2 xl:grid-cols-4">
        <AcademicMetric
          title="মোট নোটিশ"
          value={bnNumber.format(notices.length)}
          detail="নথিভুক্ত নোটিশ"
          icon={Bell}
        />
        <AcademicMetric
          title="প্রকাশিত"
          value={bnNumber.format(activeCount)}
          detail="সক্রিয় নোটিশ"
          icon={Megaphone}
        />
        <AcademicMetric
          title="চলতি মাসে"
          value={bnNumber.format(currentMonthCount)}
          detail="এই মাসে প্রকাশিত"
          icon={UsersRound}
          tone="blue"
        />
        <AcademicMetric
          title="শ্রোতা গোষ্ঠী"
          value={bnNumber.format(new Set(notices.map((item) => item.targetAudience)).size)}
          detail="ব্যবহৃত audience type"
          icon={UsersRound}
          tone="amber"
        />
      </section>

      <Card className="mb-3 rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
        <CardContent className="flex flex-wrap items-center gap-2 p-3 sm:p-4">
          <label className="relative">
            <span className="sr-only">নোটিশ খুঁজুন</span>
            <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="শিরোনাম বা বিবরণ খুঁজুন"
              className="h-9 bg-white pl-9 text-xs"
            />
          </label>
          <Select
            value={audience}
            onValueChange={(value) => {
              setAudience(value ?? "all");
              setPage(1);
            }}
          >
            <SelectTrigger aria-label="নোটিশের শ্রোতা নির্বাচন" className="h-9 min-w-36 bg-white text-xs"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">সকল শ্রোতা</SelectItem>
            {Object.entries(audienceLabels).map(([key, label]) =>
              key === "all" ? null : (
                <SelectItem key={key} value={key}>{label}</SelectItem>
              ),
            )}
            </SelectContent>
          </Select>
          <Select
            value={activeFilter}
            onValueChange={(value) => {
              setActiveFilter(value ?? "all");
              setPage(1);
            }}
          >
            <SelectTrigger aria-label="প্রকাশনার অবস্থা নির্বাচন" className="h-9 min-w-36 bg-white text-xs"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">সকল অবস্থা</SelectItem>
              <SelectItem value="active">প্রকাশিত</SelectItem>
              <SelectItem value="inactive">খসড়া / বন্ধ</SelectItem>
            </SelectContent>
          </Select>
          <Select
            value={period}
            onValueChange={(value) => {
              setPeriod((value ?? "all") as typeof period);
              setPeriodValue("");
              setPage(1);
            }}
          >
            <SelectTrigger aria-label="নোটিশের সময় নির্বাচন" className="h-9 bg-white text-xs">
              <SelectValue />
            </SelectTrigger>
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
              onChange={(value) => {
                setPeriodValue(value);
                setPage(1);
              }}
              ariaLabel="নোটিশের মাস"
            />
          ) : period !== "all" ? (
            <Input
              type={period === "year" ? "number" : "date"}
              min={period === "year" ? "1900" : undefined}
              max={period === "year" ? "2200" : undefined}
              value={periodValue}
              onChange={(event) => {
                setPeriodValue(event.target.value);
                setPage(1);
              }}
              aria-label="নোটিশের সময়সীমা"
              className="h-9 w-40 bg-white text-xs"
            />
          ) : null}
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => exportCsv("notices.csv", reportHeaders, reportRows)}
            >
              <Download /> Export CSV
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => printReport("নোটিশ তালিকা", reportHeaders, reportRows)}
            >
              <Printer /> প্রিন্ট
            </Button>
          </div>
          <Button permissionAction="create" className="h-9 text-xs" onClick={() => openForm()}>
            <Plus /> নতুন নোটিশ
          </Button>
        </CardContent>
      </Card>

      {noticesQuery.isError && (
        <div className="mb-3">
          <AcademicNotice error>{getApiErrorMessage(noticesQuery.error)}</AcademicNotice>
        </div>
      )}
      {mutationError && (
        <div className="mb-3">
          <AcademicNotice error>{getApiErrorMessage(mutationError)}</AcademicNotice>
        </div>
      )}

      <Card className="rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
        <CardContent className="space-y-3 p-3 sm:p-4">
          <div className="flex items-end justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold">প্রতিষ্ঠানের নোটিশ তালিকা</h2>
              <p className="text-[10px] text-muted-foreground">
                শিরোনাম, শ্রোতা এবং প্রকাশনার অবস্থা
              </p>
            </div>
            <span className="text-[10px] text-muted-foreground">
              {bnNumber.format(filtered.length)}টি নোটিশ
            </span>
          </div>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>নোটিশ</TableHead>
                  <TableHead>শ্রোতা</TableHead>
                  <TableHead>প্রকাশের তারিখ</TableHead>
                  <TableHead>অবস্থা</TableHead>
                  <TableHead className="text-right">কার্যক্রম</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {noticesQuery.isPending ? (
                  <TableRow>
                    <TableCell colSpan={5} className="h-24 text-center text-xs text-muted-foreground">
                      নোটিশ লোড হচ্ছে…
                    </TableCell>
                  </TableRow>
                ) : pageRows.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="h-24 text-center text-xs text-muted-foreground">
                      কোনো নোটিশ পাওয়া যায়নি।
                    </TableCell>
                  </TableRow>
                ) : (
                  pageRows.map((notice) => {
                    const publishedAt = notice.publishedAt ?? notice.createdAt;
                    return (
                      <TableRow key={notice.id}>
                        <TableCell className="min-w-64 max-w-xl">
                          <span className="block text-xs font-semibold">{notice.title}</span>
                          <span className="mt-1 line-clamp-2 block text-[10px] leading-4 text-muted-foreground">
                            {noticeContentText(notice.content)}
                          </span>
                        </TableCell>
                        <TableCell>
                          <span className="rounded-full bg-emerald-100 px-2 py-1 text-[10px]">
                            {audienceLabels[notice.targetAudience]}
                          </span>
                        </TableCell>
                        <TableCell className="whitespace-nowrap text-xs">
                          {publishedAt ? formatDate(publishedAt) : "—"}
                        </TableCell>
                        <TableCell>
                          <span className={`rounded-full px-2 py-1 text-[10px] ${
                            notice.isActive !== false
                              ? "bg-emerald-100 text-emerald-900"
                              : "bg-amber-100 text-amber-900"
                          }`}>
                            {notice.isActive !== false ? "প্রকাশিত" : "খসড়া"}
                          </span>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center justify-end gap-1">
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              aria-label="নোটিশ প্রিন্ট"
                              onClick={() =>
                                printNotice(
                                  notice.title,
                                  notice.content,
                                  {
                                    institutionName: madrasaContent.name,
                                    institutionPhone: madrasaContent.phone,
                                    institutionAddress: madrasaContent.address,
                                    date: publishedAt ? formatDate(publishedAt) : undefined,
                                  },
                                )
                              }
                            >
                              <Printer />
                            </Button>
                            <AcademicRecordActions
                              label="নোটিশ"
                              onEdit={() => openForm(notice)}
                              onDelete={() => deleteNotice.mutate(notice.id)}
                              deleting={deleteNotice.isPending}
                            />
                          </div>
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
            pageCount={pageCount}
            onChange={setPage}
            disabled={noticesQuery.isPending}
          />
        </CardContent>
      </Card>

      <Card className="mt-3 rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
        <CardContent className="grid gap-2 p-4 md:grid-cols-2">
          <div>
            <h2 className="flex items-center gap-2 text-sm font-bold">
              <Bell className="size-4 text-primary" /> নোটিশ প্রকাশের নিয়ম
            </h2>
            <p className="mt-2 text-xs leading-5 text-muted-foreground">
              সক্রিয় নোটিশ প্রকাশিত হিসেবে দেখানো হয়। নিষ্ক্রিয় করে সংরক্ষণ করলে নোটিশটি খসড়া হিসেবে থাকবে; প্রয়োজন হলে পরে আবার সক্রিয় করা যাবে।
            </p>
          </div>
          <div className="rounded-md bg-emerald-50 p-3 text-xs leading-5 text-emerald-900">
            {Object.entries(audienceLabels).map(([key, label]) => (
              <p key={key}><span className="font-semibold">{label}:</span> নির্দিষ্ট শ্রোতা গোষ্ঠীর জন্য নোটিশ।</p>
            ))}
          </div>
        </CardContent>
      </Card>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent className="overflow-y-auto sm:max-w-lg">
          <SheetHeader>
            <SheetTitle>{editing ? "নোটিশ সম্পাদনা" : "নতুন নোটিশ তৈরি"}</SheetTitle>
            <SheetDescription>শিরোনাম, বিবরণ ও শ্রোতা নির্বাচন করুন।</SheetDescription>
          </SheetHeader>
          <form
            key={editing?.id ?? "new"}
            onSubmit={submit}
            className="space-y-3 px-4 pb-5"
          >
            <label className="block space-y-1 text-xs">
              শিরোনাম
              <Input name="title" required defaultValue={editing?.title} className="bg-white" />
            </label>
            <div className="space-y-1.5">
              <span className="text-xs">বিস্তারিত বিবরণ</span>
              <p className="text-[10px] text-muted-foreground">
                লেখা বাছাই করে গাঢ়, বাঁকা, আন্ডারলাইন অথবা তালিকা যোগ করুন।
              </p>
              <NoticeEditor key={editing?.id ?? "new"} initialValue={editing?.content ?? ""} />
            </div>
            <label className="block space-y-1 text-xs">
              শ্রোতা
              <select
                name="targetAudience"
                required
                defaultValue={editing?.targetAudience ?? "all"}
                className="h-9 w-full rounded-md border border-input bg-white px-2 text-xs"
              >
                {Object.entries(audienceLabels).map(([key, label]) => (
                  <option key={key} value={key}>{label}</option>
                ))}
              </select>
            </label>
            <label className="block space-y-1 text-xs">
              প্রকাশের তারিখ ও সময়
              <Input
                name="publishedAt"
                type="datetime-local"
                defaultValue={localDateTime(editing?.publishedAt)}
                className="bg-white"
              />
            </label>
            <label className="flex items-center gap-2 text-xs">
              <input
                name="isActive"
                type="checkbox"
                defaultChecked={editing?.isActive !== false}
              />
              সক্রিয় / প্রকাশিত
            </label>
            {formError && <AcademicNotice error>{formError}</AcademicNotice>}
            {(createNotice.error ?? updateNotice.error) && (
              <AcademicNotice error>
                {getApiErrorMessage(createNotice.error ?? updateNotice.error)}
              </AcademicNotice>
            )}
            {(createNotice.isPending || updateNotice.isPending) && (
              <AcademicNotice>নোটিশ সংরক্ষণ হচ্ছে…</AcademicNotice>
            )}
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>বাতিল</Button>
              <Button permissionAction={editing ? "update" : "create"} type="submit" disabled={createNotice.isPending || updateNotice.isPending}>
                {editing ? "হালনাগাদ" : "সংরক্ষণ"}
              </Button>
            </div>
          </form>
        </SheetContent>
      </Sheet>
    </>
  );
}