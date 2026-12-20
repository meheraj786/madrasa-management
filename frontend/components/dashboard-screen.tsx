"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  BookOpen,
  CalendarDays,
  ChevronDown,
  CircleDollarSign,
  CreditCard,
  GraduationCap,
  HandCoins,
  LogOut,
  KeyRound,
  Menu,
  Plus,
  Search,
  UserRoundPlus,
  UsersRound,
  Wallet,
} from "lucide-react";
import { getApiErrorMessage } from "@/server/api-client";
import {
  useCurrentAdmin,
  useAcademicYearSettings,
  useDashboardSummary,
  useLogout,
  studentAttendanceHooks,
  studentHooks,
  donationHooks,
} from "@/hooks/api-hooks";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { PasswordChangeDialog } from "@/components/password-change-dialog";
import { AdminNavigation } from "@/components/admin-shell";
import {
  canAdminPerform,
  modulePaths,
} from "@/lib/admin-permissions";
import { permissionModules } from "@/validators/auth";

const numberFormat = new Intl.NumberFormat("bn-BD");
const moneyFormat = new Intl.NumberFormat("bn-BD", {
  style: "currency",
  currency: "BDT",
  maximumFractionDigits: 0,
});
const subscribeToDate = (onStoreChange: () => void) => {
  const intervalId = window.setInterval(onStoreChange, 60_000);
  return () => window.clearInterval(intervalId);
};
const getCurrentDate = () =>
  new Intl.DateTimeFormat("bn-BD", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());

function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <Image
        src="/logo.png"
        alt=""
        width={40}
        height={40}
        className="size-10 shrink-0 rounded-lg object-contain"
      />
      {!compact && (
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-emerald-950">
            মাদরাসা তালীমুল ইসলাম
          </p>
          <p className="text-[10px] text-muted-foreground">
            ব্যবস্থাপনা প্যানেল
          </p>
        </div>
      )}
    </div>
  );
}

function Sidebar() {
  return (
    <aside className="sticky top-0 hidden h-screen max-h-screen w-54.5 shrink-0 self-start flex-col border-r border-emerald-900/5 bg-[#e1f7eb] lg:flex">
      <div className="flex h-15 items-center px-4">
        <BrandMark />
      </div>
      <Separator className="bg-emerald-900/10" />
      <div className="min-h-0 flex-1 overflow-y-auto px-2.5 py-3">
        <AdminNavigation pathname="/dashboard" />
      </div>
      <div className="border-t border-emerald-900/5 px-4 py-3 text-[10px] text-emerald-900/60">
        ভার্সন ১.০.০ · নিরাপদ সংযোগ
      </div>
    </aside>
  );
}

function MetricCard({
  label,
  value,
  detail,
  icon: Icon,
  tone = "green",
}: {
  label: string;
  value: number | undefined;
  detail: string;
  icon: typeof UsersRound;
  tone?: "green" | "yellow" | "red" | "teal";
}) {
  const toneClass = {
    green: "bg-emerald-100 text-emerald-800",
    yellow: "bg-amber-100 text-amber-800",
    red: "bg-rose-100 text-rose-700",
    teal: "bg-teal-100 text-teal-800",
  }[tone];

  return (
    <Card className="rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
      <CardContent className="p-3.5">
        <div className="flex items-start justify-between gap-2">
          <p className="text-xs font-medium text-muted-foreground">{label}</p>
          <span
            className={`grid size-7 shrink-0 place-items-center rounded-md ${toneClass}`}
          >
            <Icon className="size-4" aria-hidden="true" />
          </span>
        </div>
        <p className="mt-2 text-[26px] font-bold leading-none text-emerald-950">
          {value === undefined ? "—" : numberFormat.format(value)}
          <span className="ml-1 text-[11px] font-medium text-muted-foreground">
            জন / টি
          </span>
        </p>
        <p className="mt-2 text-[10px] text-muted-foreground">{detail}</p>
      </CardContent>
    </Card>
  );
}

function AttendanceChart({
  records,
  isLoading,
}: {
  records: Array<{ date: string; status: string }>;
  isLoading: boolean;
}) {
  const days = ["শনি", "রবি", "সোম", "মঙ্গল", "বুধ", "বৃহঃ", "শুক্র"];
  const values = days.map((day, dayIndex) => {
    const matching = records.filter((record) => {
      const recordDay = (new Date(record.date).getDay() + 1) % 7;
      return recordDay === dayIndex;
    });
    return {
      day,
      present: matching.filter((record) => record.status === "present").length,
      absent: matching.filter((record) => record.status !== "present").length,
    };
  });
  const maximum = Math.max(
    1,
    ...values.flatMap((item) => [item.present, item.absent]),
  );

  return (
    <div className="pt-4">
      {isLoading ? (
        <div className="grid h-37.5 place-items-center text-xs text-muted-foreground">
          তথ্য লোড হচ্ছে…
        </div>
      ) : records.length === 0 ? (
        <div className="grid h-37.5 place-items-center text-xs text-muted-foreground">
          উপস্থিতির তথ্য পাওয়া যায়নি
        </div>
      ) : (
        <div className="flex h-37.5 items-end justify-between gap-2 border-b border-dashed border-emerald-900/15 px-1">
          {values.map((item) => (
            <div
              key={item.day}
              className="flex h-full flex-1 flex-col items-center justify-end gap-2"
            >
              <div className="flex h-30.5 w-full items-end justify-center gap-1">
                <div
                  className="w-[min(34%,18px)] rounded-t-[3px] bg-primary transition-[height]"
                  style={{
                    height: `${Math.max(3, (item.present / maximum) * 100)}%`,
                  }}
                  title={`${item.day}: উপস্থিত ${numberFormat.format(item.present)}`}
                />
                <div
                  className="w-[min(34%,18px)] rounded-t-[3px] bg-amber-400 transition-[height]"
                  style={{
                    height: `${Math.max(3, (item.absent / maximum) * 100)}%`,
                  }}
                  title={`${item.day}: অনুপস্থিত ${numberFormat.format(item.absent)}`}
                />
              </div>
              <span className="pb-2 text-[10px] text-muted-foreground">
                {item.day}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function DashboardScreen() {
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [search, setSearch] = useState("");
  const currentDate = useSyncExternalStore(
    subscribeToDate,
    getCurrentDate,
    () => "",
  );
  const adminQuery = useCurrentAdmin();
  const academicYearSettings = useAcademicYearSettings();
  const academicYearLabel = academicYearSettings.isPending
    ? "লোড হচ্ছে…"
    : academicYearSettings.isError
      ? "তথ্য পাওয়া যায়নি"
      : academicYearSettings.data.currentAcademicYear?.name ??
        "নির্ধারিত নেই";
  const canViewDashboard = Boolean(
    adminQuery.data &&
      canAdminPerform(adminQuery.data, "dashboard", "view"),
  );
  const canViewStudents = Boolean(
    adminQuery.data && canAdminPerform(adminQuery.data, "students", "view"),
  );
  const canViewAttendance = Boolean(
    adminQuery.data && canAdminPerform(adminQuery.data, "attendance", "view"),
  );
  const canViewDonations = Boolean(
    adminQuery.data && canAdminPerform(adminQuery.data, "donations", "view"),
  );
  const summaryQuery = useDashboardSummary(adminQuery.isSuccess && canViewDashboard);
  const studentsQuery = studentHooks.useList(
    { page: 1, limit: 6 },
    adminQuery.isSuccess && canViewStudents,
  );
  const attendanceQuery = studentAttendanceHooks.useList(
    {
      page: 1,
      limit: 100,
    },
    adminQuery.isSuccess && canViewAttendance,
  );
  const donationsQuery = donationHooks.useList(
    { page: 1, limit: 5 },
    adminQuery.isSuccess && canViewDonations,
  );
  const logout = useLogout();

  useEffect(() => {
    if (adminQuery.isError) router.replace("/");
  }, [adminQuery.isError, router]);
  useEffect(() => {
    if (!adminQuery.data || canViewDashboard) return;
    const firstAllowedModule = permissionModules.find(
      (module) =>
        module !== "dashboard" &&
        canAdminPerform(adminQuery.data, module, "view"),
    );
    if (firstAllowedModule) router.replace(modulePaths[firstAllowedModule]);
  }, [adminQuery.data, canViewDashboard, router]);

  const summary = summaryQuery.data;
  const recentStudents = (studentsQuery.data?.data ?? []).filter((student) =>
    `${student.name} ${student.studentId} ${student.rollNumber}`
      .toLocaleLowerCase("bn-BD")
      .includes(search.toLocaleLowerCase("bn-BD")),
  );
  const attendanceRecords = attendanceQuery.data?.data ?? [];
  const donations = donationsQuery.data?.data ?? [];
  if (adminQuery.isPending || adminQuery.isError) {
    return (
      <main className="mint-pattern grid min-h-screen place-items-center px-4">
        <div className="flex items-center gap-2 text-sm text-emerald-900">
          <span className="size-2 animate-pulse rounded-full bg-primary" />
          নিরাপদ সংযোগ যাচাই করা হচ্ছে…
        </div>
      </main>
    );
  }
  if (!canViewDashboard) {
    return (
      <main className="mint-pattern grid min-h-screen place-items-center px-4">
        <p role="alert" className="rounded-lg bg-white p-5 text-sm text-destructive">
          ড্যাশবোর্ড দেখার অনুমতি নেই। অনুমতিপ্রাপ্ত মডিউলে পাঠানো হচ্ছে…
        </p>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-[#eafbf2] text-emerald-950">
      <div className="flex min-h-screen">
        <Sidebar />

        <div className="min-w-0 flex-1">
          <header className="sticky top-0 z-30 flex h-15 items-center justify-between border-b border-emerald-900/5 bg-[#f7fffa]/95 px-3 backdrop-blur sm:px-5 lg:px-7">
            <div className="flex min-w-0 items-center gap-2.5">
              <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                <SheetTrigger
                  render={
                    <Button
                      variant="ghost"
                      size="icon"
                      className="lg:hidden"
                      aria-label="মেনু খুলুন"
                    />
                  }
                >
                  <Menu />
                </SheetTrigger>
                <SheetContent
                  side="left"
                  className="w-70 bg-[#e1f7eb] p-0 sm:max-w-70"
                >
                  <SheetHeader className="border-b border-emerald-900/10 px-4 py-4">
                    <SheetTitle>
                      <BrandMark />
                    </SheetTitle>
                  </SheetHeader>
                  <div className="overflow-y-auto px-2.5 py-3">
                    <AdminNavigation
                      pathname="/dashboard"
                      onNavigate={() => setMobileOpen(false)}
                    />
                  </div>
                </SheetContent>
              </Sheet>
              <div className="hidden sm:block">
                <BrandMark compact />
              </div>
              <Separator
                orientation="vertical"
                className="mx-1 hidden h-7 sm:block"
              />
              <p className="truncate text-[11px] text-muted-foreground">
                শিক্ষাবর্ষ: {academicYearLabel}{" "}
                <span className="px-1">|</span> {currentDate}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-1 sm:gap-2">
              <Tooltip>
                <TooltipTrigger
                  render={
                    <Button
                      variant="ghost"
                      size="icon"
                      className="relative"
                      aria-label="বিজ্ঞপ্তি"
                    />
                  }
                >
                  <Bell />
                  <span className="absolute right-2 top-1.5 size-2 rounded-full border border-white bg-rose-500" />
                </TooltipTrigger>
                <TooltipContent>বিজ্ঞপ্তি</TooltipContent>
              </Tooltip>
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <Button
                      variant="ghost"
                      className="h-9 gap-2 px-2"
                      aria-label="অ্যাডমিন মেনু"
                    />
                  }
                >
                  <Avatar className="size-7">
                    <AvatarFallback className="bg-primary text-[10px] text-primary-foreground">
                      {adminQuery.data.name.slice(0, 1)}
                    </AvatarFallback>
                  </Avatar>
                  <span className="hidden max-w-32.5 truncate text-left text-[11px] sm:block">
                    <span className="block font-semibold">
                      {adminQuery.data.name}
                    </span>
                    <span className="block text-[9px] text-muted-foreground">
                      অ্যাডমিন
                    </span>
                  </span>
                  <ChevronDown className="hidden size-3.5 sm:block" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuGroup>
                    <DropdownMenuLabel>
                      {adminQuery.data.email}
                    </DropdownMenuLabel>
                  </DropdownMenuGroup>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => setPasswordOpen(true)}>
                    <KeyRound /> পাসওয়ার্ড পরিবর্তন
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    variant="destructive"
                    onClick={() =>
                      logout.mutate(undefined, {
                        onSuccess: () => router.replace("/"),
                      })
                    }
                  >
                    <LogOut /> লগআউট
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </header>

          <PasswordChangeDialog open={passwordOpen} onOpenChange={setPasswordOpen} />

          <main className="mx-auto w-full max-w-[1600px] px-3 py-4 sm:px-5 lg:px-7 lg:py-5">
            {(!canViewStudents || !canViewAttendance || !canViewDonations) && (
              <p role="status" className="mb-3 rounded-md bg-amber-50 px-3 py-2 text-xs text-amber-900">
                কিছু ড্যাশবোর্ড তথ্য দেখানো হয়নি, কারণ সংশ্লিষ্ট মডিউলে দেখার অনুমতি নেই।
              </p>
            )}
            <section id="overview" className="dashboard-enter scroll-mt-20">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-linear-to-r from-[#d6f5e5] to-[#e9fbf2] px-4 py-4 sm:px-5">
                <div>
                  <p className="mb-1 text-[10px] font-semibold text-primary">
                    আসসালামু আলাইকুম, {adminQuery.data.name}
                  </p>
                  <h1 className="text-lg font-bold leading-tight text-emerald-950 sm:text-xl">
                    প্রশাসনিক সারসংক্ষেপ
                  </h1>
                  <p className="mt-1 text-[11px] text-emerald-900/65">
                    মাদরাসার সার্বিক কার্যক্রম, দৈনিক হিসাব ও শিক্ষার্থীদের
                    অবস্থা।
                  </p>
                </div>
                <div className="flex items-center gap-2 rounded-md border border-white/90 bg-white/80 px-3 py-2 text-xs shadow-sm">
                  <CalendarDays
                    className="size-4 text-primary"
                    aria-hidden="true"
                  />
                  <span>
                    <span className="block font-semibold">{currentDate}</span>
                    <span className="block text-[10px] text-muted-foreground">
                      আজকের তারিখ
                    </span>
                  </span>
                </div>
              </div>

              <div className="mb-4 grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-4">
                {canAdminPerform(adminQuery.data, "students", "view") &&
                  canAdminPerform(adminQuery.data, "students", "create") && <Link
                  href="/students/new"
                  className="flex min-h-14 items-center justify-between rounded-lg bg-primary px-4 py-2 text-primary-foreground shadow-sm transition hover:bg-primary/95"
                >
                  <span className="flex items-center gap-2 text-xs font-semibold">
                    <UserRoundPlus className="size-4" /> নতুন ছাত্র ভর্তি
                  </span>
                  <ArrowRight className="size-4" />
                </Link>}
                {canAdminPerform(adminQuery.data, "fees", "view") &&
                  canAdminPerform(adminQuery.data, "fees", "create") && <Link
                  href="/fees"
                  className="flex min-h-14 items-center justify-between rounded-lg bg-[#ccefe0] px-4 py-2 text-emerald-950 transition hover:bg-[#c1e9d8]"
                >
                  <span className="flex items-center gap-2 text-xs font-semibold">
                    <CreditCard className="size-4" /> ফি গ্রহণ করুন
                  </span>
                  <ArrowRight className="size-4" />
                </Link>}
                {canAdminPerform(adminQuery.data, "donations", "view") &&
                  canAdminPerform(adminQuery.data, "donations", "create") && <Link
                  href="/donations"
                  className="flex min-h-14 items-center justify-between rounded-lg bg-[#bcebdc] px-4 py-2 text-emerald-950 transition hover:bg-[#afe4d3]"
                >
                  <span className="flex items-center gap-2 text-xs font-semibold">
                    <HandCoins className="size-4" /> অনুদান যুক্ত করুন
                  </span>
                  <Plus className="size-4" />
                </Link>}
                {canAdminPerform(adminQuery.data, "expenses", "view") &&
                  canAdminPerform(adminQuery.data, "expenses", "create") && <Link
                  href="/expenses"
                  className="flex min-h-14 items-center justify-between rounded-lg bg-[#ffe28d] px-4 py-2 text-amber-950 transition hover:bg-[#ffda74]"
                >
                  <span className="flex items-center gap-2 text-xs font-semibold">
                    <CircleDollarSign className="size-4" /> খরচ লিখুন
                  </span>
                  <ArrowRight className="size-4" />
                </Link>}
              </div>

              {summaryQuery.isError && (
                <p
                  role="status"
                  className="mb-3 rounded-md bg-amber-50 px-3 py-2 text-xs text-amber-900"
                >
                  সারসংক্ষেপ লোড করা যায়নি:{" "}
                  {getApiErrorMessage(summaryQuery.error)}
                </p>
              )}

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 2xl:grid-cols-6">
                <MetricCard
                  label="মোট ছাত্র সংখ্যা"
                  value={summary?.students}
                  detail="সক্রিয় শিক্ষার্থী"
                  icon={UsersRound}
                />
                <MetricCard
                  label="শিক্ষক মণ্ডলী"
                  value={summary?.teachers}
                  detail="শিক্ষক তালিকায় নিবন্ধিত"
                  icon={GraduationCap}
                  tone="teal"
                />
                <MetricCard
                  label="মোট ক্লাস"
                  value={summary?.classes}
                  detail="চলমান শ্রেণি"
                  icon={BookOpen}
                  tone="yellow"
                />
                <MetricCard
                  label="বকেয়া ফি"
                  value={summary?.pendingFees}
                  detail="পরিশোধের অপেক্ষায়"
                  icon={CreditCard}
                  tone="red"
                />
                <MetricCard
                  label="মোট অনুদান এন্ট্রি"
                  value={summary?.donations}
                  detail="নথিভুক্ত অনুদান"
                  icon={HandCoins}
                />
                <MetricCard
                  label="মোট ব্যয় এন্ট্রি"
                  value={summary?.expenses}
                  detail="নথিভুক্ত ব্যয়"
                  icon={Wallet}
                  tone="yellow"
                />
              </div>
            </section>

            <section className="mt-3 grid scroll-mt-20 gap-3 xl:grid-cols-[minmax(0,1.8fr)_minmax(280px,0.9fr)]">
              <Card
                id="attendance"
                className="scroll-mt-20 rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5"
              >
                <CardHeader className="flex-row items-center justify-between px-4 pb-0 pt-3.5">
                  <div>
                    <CardTitle className="text-sm font-bold">
                      সাপ্তাহিক উপস্থিতি
                    </CardTitle>
                    <p className="mt-0.5 text-[10px] text-muted-foreground">
                      সাম্প্রতিক হাজিরা রেকর্ডের সারাংশ
                    </p>
                  </div>
                  <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <i className="size-2 rounded-full bg-primary" /> উপস্থিত
                    </span>
                    <span className="flex items-center gap-1">
                      <i className="size-2 rounded-full bg-amber-400" />{" "}
                      অনুপস্থিত / ছুটি
                    </span>
                  </div>
                </CardHeader>
                <CardContent className="px-4 pb-3">
                  <AttendanceChart
                    records={attendanceRecords}
                    isLoading={attendanceQuery.isPending}
                  />
                  <div className="mt-2 flex items-center justify-between text-[10px] text-muted-foreground">
                    <span>
                      দেখানো রেকর্ড:{" "}
                      {numberFormat.format(attendanceRecords.length)}
                    </span>
                    <span className="flex items-center gap-1 text-primary">
                      <ArrowUpRight className="size-3" /> হাজিরা মডিউল
                    </span>
                  </div>
                </CardContent>
              </Card>

              <Card
                id="finance"
                className="scroll-mt-20 rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5"
              >
                <CardHeader className="flex-row items-start justify-between px-4 pb-0 pt-3.5">
                  <div>
                    <CardTitle className="text-sm font-bold">
                      আর্থিক অবস্থা
                    </CardTitle>
                    <p className="mt-0.5 text-[10px] text-muted-foreground">
                      বর্তমান নথিভুক্ত হিসাব
                    </p>
                  </div>
                  <Wallet className="size-4 text-primary" />
                </CardHeader>
                <CardContent className="space-y-4 px-4 pb-4 pt-4">
                  <div className="flex items-center justify-between rounded-md bg-emerald-50 px-3 py-2.5">
                    <div>
                      <p className="text-[10px] text-muted-foreground">
                        বকেয়া ফি রেকর্ড
                      </p>
                      <p className="mt-1 text-xl font-bold">
                        {summary
                          ? numberFormat.format(summary.pendingFees)
                          : "—"}
                      </p>
                    </div>
                    <Badge className="border-0 bg-amber-100 text-[9px] text-amber-900 hover:bg-amber-100">
                      পরিশোধ অপেক্ষায়
                    </Badge>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-[10px]">
                    <div className="rounded-md border border-emerald-900/5 p-2.5">
                      <p className="text-muted-foreground">অনুদান এন্ট্রি</p>
                      <p className="mt-1 text-base font-bold">
                        {summary ? numberFormat.format(summary.donations) : "—"}
                      </p>
                    </div>
                    <div className="rounded-md border border-emerald-900/5 p-2.5">
                      <p className="text-muted-foreground">ব্যয় এন্ট্রি</p>
                      <p className="mt-1 text-base font-bold">
                        {summary ? numberFormat.format(summary.expenses) : "—"}
                      </p>
                    </div>
                  </div>
                  <div>
                    <div className="mb-1 flex justify-between text-[10px]">
                      <span className="text-muted-foreground">
                        অনুদানের তথ্য লোড
                      </span>
                      <span>
                        {donationsQuery.isLoading
                          ? "…"
                          : numberFormat.format(donations.length)}
                      </span>
                    </div>
                    <Progress
                      value={
                        donations.length
                          ? Math.min(100, donations.length * 20)
                          : 0
                      }
                      className="h-1.5 bg-emerald-100"
                    />
                  </div>
                </CardContent>
              </Card>
            </section>

            <section className="mt-3 grid scroll-mt-20 gap-3 xl:grid-cols-[minmax(0,1.5fr)_minmax(290px,0.9fr)]">
              <Card
                id="students"
                className="scroll-mt-20 rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5"
              >
                <CardHeader className="flex-col gap-3 px-4 pb-2 pt-3.5 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <CardTitle className="text-sm font-bold">
                      সাম্প্রতিক ভর্তি হওয়া ছাত্র
                    </CardTitle>
                    <p className="mt-0.5 text-[10px] text-muted-foreground">
                      সর্বশেষ নিবন্ধিত শিক্ষার্থীদের তালিকা
                    </p>
                  </div>
                  <div className="flex w-full items-center gap-2 sm:w-auto">
                    <div className="relative min-w-0 flex-1 sm:w-44">
                      <Search className="absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="ছাত্র খুঁজুন"
                        className="h-8 rounded-md bg-white pl-8 text-xs"
                      />
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 shrink-0 text-[10px] text-primary"
                    >
                      সব দেখুন <ArrowRight />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="px-3 pb-3">
                  <Table className="min-w-140 text-left text-[10px]">
                    <TableHeader>
                      <TableRow className="border-0 bg-[#e2f7ec] text-emerald-900/75 hover:bg-[#e2f7ec]">
                        <TableHead className="rounded-l-md px-2.5 py-2 font-semibold">
                          আইডি
                        </TableHead>
                        <TableHead className="px-2.5 py-2 font-semibold">
                          শিক্ষার্থীর নাম
                        </TableHead>
                        <TableHead className="px-2.5 py-2 font-semibold">
                          রোল
                        </TableHead>
                        <TableHead className="px-2.5 py-2 font-semibold">
                          ভর্তি তারিখ
                        </TableHead>
                        <TableHead className="rounded-r-md px-2.5 py-2 font-semibold">
                          অবস্থা
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {studentsQuery.isPending ? (
                        <TableRow>
                          <TableCell
                            colSpan={5}
                            className="py-8 text-center text-muted-foreground"
                          >
                            তথ্য লোড হচ্ছে…
                          </TableCell>
                        </TableRow>
                      ) : recentStudents.length === 0 ? (
                        <TableRow>
                          <TableCell
                            colSpan={5}
                            className="py-8 text-center text-muted-foreground"
                          >
                            কোনো শিক্ষার্থী পাওয়া যায়নি
                          </TableCell>
                        </TableRow>
                      ) : (
                        recentStudents.map((student) => (
                          <TableRow
                            key={student.id}
                            className="border-b border-emerald-900/5 last:border-0"
                          >
                            <TableCell className="px-2.5 py-3 font-medium text-primary">
                              {student.studentId}
                            </TableCell>
                            <TableCell className="px-2.5 py-3">
                              <span className="block font-semibold">
                                {student.name}
                              </span>
                              <span className="text-[9px] text-muted-foreground">
                                {student.nameBn}
                              </span>
                            </TableCell>
                            <TableCell className="px-2.5 py-3">
                              {student.rollNumber}
                            </TableCell>
                            <TableCell className="px-2.5 py-3">
                              {new Intl.DateTimeFormat("bn-BD", {
                                day: "2-digit",
                                month: "short",
                                year: "numeric",
                              }).format(new Date(student.admissionDate))}
                            </TableCell>
                            <TableCell className="px-2.5 py-3">
                              <Badge className="border-0 bg-emerald-100 text-[9px] text-emerald-800 hover:bg-emerald-100">
                                সক্রিয়
                              </Badge>
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                  {studentsQuery.isError && (
                    <p className="px-2 pt-2 text-xs text-destructive">
                      {getApiErrorMessage(studentsQuery.error)}
                    </p>
                  )}
                </CardContent>
              </Card>

              <Card
                id="donations"
                className="scroll-mt-20 rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5"
              >
                <CardHeader className="flex-row items-center justify-between px-4 pb-1 pt-3.5">
                  <div>
                    <CardTitle className="text-sm font-bold">
                      সাম্প্রতিক অনুদান
                    </CardTitle>
                    <p className="mt-0.5 text-[10px] text-muted-foreground">
                      সর্বশেষ নথিভুক্ত অনুদান
                    </p>
                  </div>
                  <HandCoins className="size-4 text-primary" />
                </CardHeader>
                <CardContent className="space-y-2 px-3 pb-3 pt-2">
                  {donationsQuery.isPending ? (
                    <p className="py-7 text-center text-xs text-muted-foreground">
                      তথ্য লোড হচ্ছে…
                    </p>
                  ) : donations.length === 0 ? (
                    <p className="py-7 text-center text-xs text-muted-foreground">
                      এখনও কোনো অনুদান নথিভুক্ত হয়নি
                    </p>
                  ) : (
                    donations.map((donation) => (
                      <div
                        key={donation.id}
                        className="flex items-center gap-2.5 rounded-md bg-[#e8f9ef] px-2.5 py-2"
                      >
                        <Avatar className="size-8">
                          <AvatarFallback className="bg-emerald-200 text-[10px] text-emerald-900">
                            {donation.donorName.slice(0, 1)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[11px] font-semibold">
                            {donation.donorName}
                          </p>
                          <p className="truncate text-[9px] text-muted-foreground">
                            {donation.donationType} · {donation.paymentMethod}
                          </p>
                        </div>
                        <p className="shrink-0 text-xs font-bold text-primary">
                          {moneyFormat.format(donation.amount)}
                        </p>
                      </div>
                    ))
                  )}
                  {donationsQuery.isError && (
                    <p className="px-1 text-xs text-destructive">
                      {getApiErrorMessage(donationsQuery.error)}
                    </p>
                  )}
                  <div className="pt-1 text-center">
                    <Button
                      variant="secondary"
                      size="sm"
                      className="h-8 w-full text-[10px]"
                    >
                      সব অনুদানের হিসাব <ArrowRight />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </section>

            <footer className="mt-5 border-t border-emerald-900/10 py-3 text-center text-[10px] text-muted-foreground">
              © ২০২৫ মাদরাসা তালীমুল ইসলাম <span className="px-1">·</span> সকল
              স্বত্ব সংরক্ষিত <span className="px-1">|</span> পরিচালনায়: মাদরাসা
              প্রশাসন
            </footer>
          </main>
        </div>
      </div>
    </div>
  );
}
