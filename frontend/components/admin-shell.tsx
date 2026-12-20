"use client";

import {
  useEffect,
  useSyncExternalStore,
  useState,
  type ReactNode,
} from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Banknote,
  Bell,
  Boxes,
  BookOpen,
  ChevronDown,
  ClipboardCheck,
  CreditCard,
  GraduationCap,
  HandCoins,
  House,
  CalendarDays,
  CalendarClock,
  ChartNoAxesCombined,
  KeyRound,
  LayoutDashboard,
  Library,
  LogOut,
  Menu,
  Utensils,
  UsersRound,
  Wallet,
} from "lucide-react";
import Image from "next/image";
import {
  useAcademicYearSettings,
  useAllAcademicYears,
  useCurrentAdmin,
  useLogout,
  useUpdateAcademicYearSettings,
} from "@/hooks/api-hooks";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { PasswordChangeDialog } from "@/components/password-change-dialog";
import { PwaInstallButton } from "@/components/pwa-install-button";
import { AdminPermissionProvider } from "@/components/admin-permission-context";
import {
  canAdminPerform,
  moduleForPath,
} from "@/lib/admin-permissions";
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

const navigationGroups = [
  {
    title: "Dashboard & Overview",
    items: [
      { title: "ড্যাশবোর্ড", href: "/dashboard", icon: LayoutDashboard },
      { title: "রিপোর্ট", href: "/reports", icon: ChartNoAxesCombined },
    ],
  },
  {
    title: "Academic Management",
    items: [
      { title: "ছাত্র ব্যবস্থাপনা", href: "/students", icon: GraduationCap },
      { title: "শিক্ষক মণ্ডলী", href: "/teachers", icon: BookOpen },
      { title: "স্টাফ ও কর্মচারী", href: "/staff", icon: UsersRound },
      { title: "ক্লাস ও বিষয়", href: "/classes", icon: BookOpen },
      { title: "বিষয় তালিকা", href: "/subjects", icon: BookOpen },
      { title: "রুটিন / সময়সূচি", href: "/routines", icon: CalendarDays },
      { title: "পরীক্ষা ও ফলাফল", href: "/exams", icon: ClipboardCheck },
      { title: "লাইব্রেরি", href: "/library", icon: Library },
    ],
  },
  {
    title: "Student Activities",
    items: [
      { title: "হাজিরা ও উপস্থিতি", href: "/attendance", icon: ClipboardCheck },
      { title: "আবাসিক / হোস্টেল", href: "/hostel", icon: House },
      { title: "খাবার ব্যবস্থাপনা", href: "/meals", icon: Utensils },
    ],
  },
  {
    title: "Financial Management",
    items: [
      { title: "ফি ও পেমেন্ট", href: "/fees", icon: CreditCard },
      { title: "অনুদান ও দানপত্র", href: "/donations", icon: HandCoins },
      { title: "বেতন ব্যবস্থাপনা", href: "/salaries", icon: Banknote },
      { title: "ব্যয় ও হিসাব", href: "/expenses", icon: Wallet },
      { title: "ইমদাদী তলাবা", href: "/imdad", icon: HandCoins },
      { title: "আজীবন সদস্য", href: "/lifetime-members", icon: UsersRound },
    ],
  },
  {
    title: "Administration",
    items: [
      { title: "শিক্ষাবর্ষ", href: "/academic-years", icon: CalendarDays },
      { title: "সম্পদ ব্যবস্থাপনা", href: "/assets", icon: Boxes },
      { title: "নোটিশ বোর্ড", href: "/notices", icon: Bell },
      { title: "Agenda", href: "/agendas", icon: CalendarClock },
    ],
  },
];

const subscribe = (onStoreChange: () => void) => {
  const intervalId = window.setInterval(onStoreChange, 60_000);
  return () => window.clearInterval(intervalId);
};
const getToday = () =>
  new Intl.DateTimeFormat("bn-BD", {
    weekday: "long",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date());

function Brand() {
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <Image
        src="/logo.png"
        alt=""
        width={36}
        height={36}
        className="size-9 shrink-0 rounded-lg object-contain"
      />
      <span className="min-w-0">
        <span className="block truncate text-xs font-bold text-emerald-950">
          মাদরাসা তালীমুল ইসলাম
        </span>
        <span className="block text-[9px] text-muted-foreground">
          ব্যবস্থাপনা প্যানেল
        </span>
      </span>
    </div>
  );
}

export function AdminNavigation({
  pathname,
  onNavigate,
}: {
  pathname: string;
  onNavigate?: () => void;
}) {
  const adminQuery = useCurrentAdmin();
  const admin = adminQuery.data;
  const visibleGroups = navigationGroups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => {
        const permissionModule = moduleForPath(item.href);
        return (
          admin &&
          permissionModule &&
          canAdminPerform(admin, permissionModule, "view")
        );
      }),
    }))
    .filter((group) => group.items.length > 0);

  return (
    <nav className="space-y-1" aria-label="প্রধান নেভিগেশন">
      {visibleGroups.map(({ title: groupTitle, items }, index) => (
        <section key={groupTitle} className={index === 0 ? "" : "pt-3"}>
          <h2 className="mb-1 px-2.5 text-[9px] font-semibold uppercase tracking-wider text-emerald-900/50">
            {groupTitle}
          </h2>
          <div className="space-y-1">
            {items.map(({ title, href, icon: Icon }) => {
              const active =
                pathname === href ||
                (href !== "/dashboard" && pathname.startsWith(`${href}/`));
              return (
                <Link
                  key={title}
                  href={href}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  className={`flex min-h-9 items-center gap-2.5 rounded-md px-2.5 text-xs transition-colors ${active ? "bg-primary font-semibold text-primary-foreground shadow-sm" : "text-emerald-950/75 hover:bg-white/70 hover:text-primary"}`}
                >
                  <Icon className="size-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{title}</span>
                </Link>
              );
            })}
          </div>
        </section>
      ))}
      {admin?.isSuperAdmin && (
        <>
          <Link
            href="/admin-users"
            onClick={onNavigate}
            aria-current={pathname.startsWith("/admin-users") ? "page" : undefined}
            className={`mt-3 flex min-h-9 items-center gap-2.5 rounded-md px-2.5 text-xs ${pathname.startsWith("/admin-users") ? "bg-primary font-semibold text-primary-foreground shadow-sm" : "text-emerald-950/75 hover:bg-white/70 hover:text-primary"}`}
          >
            <UsersRound className="size-4 shrink-0" />
            <span>অ্যাডমিন ব্যবহারকারী</span>
          </Link>
          <Link
            href="/activity-logs"
            onClick={onNavigate}
            aria-current={pathname.startsWith("/activity-logs") ? "page" : undefined}
            className={`flex min-h-9 items-center gap-2.5 rounded-md px-2.5 text-xs ${pathname.startsWith("/activity-logs") ? "bg-primary font-semibold text-primary-foreground shadow-sm" : "text-emerald-950/75 hover:bg-white/70 hover:text-primary"}`}
          >
            <ClipboardCheck className="size-4 shrink-0" />
            <span>কার্যক্রম লগ</span>
          </Link>
        </>
      )}
    </nav>
  );
}

export function AdminShell({
  title,
  description,
  actions,
  children,
}: {
  title: string;
  description: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [academicYearOpen, setAcademicYearOpen] = useState(false);
  const [selectedAcademicYearId, setSelectedAcademicYearId] = useState("");
  const today = useSyncExternalStore(subscribe, getToday, () => "");
  const admin = useCurrentAdmin();
  const logout = useLogout();
  const academicYearSettings = useAcademicYearSettings();
  const academicYears = useAllAcademicYears();
  const updateAcademicYearSettings = useUpdateAcademicYearSettings();
  const academicYearLabel = academicYearSettings.isPending
    ? "লোড হচ্ছে…"
    : academicYearSettings.isError
      ? "তথ্য পাওয়া যায়নি"
      : academicYearSettings.data.currentAcademicYear?.name ??
        "নির্ধারিত নেই";

  useEffect(() => {
    if (admin.isError) router.replace("/");
  }, [admin.isError, router]);

  if (admin.isPending || admin.isError) {
    return (
      <main className="mint-pattern grid min-h-screen place-items-center px-4">
        <div className="flex items-center gap-2 text-sm text-emerald-900">
          <span className="size-2 animate-pulse rounded-full bg-primary" />
          নিরাপদ সংযোগ যাচাই করা হচ্ছে…
        </div>
      </main>
    );
  }
  const permissionModule = moduleForPath(pathname);
  const hasPagePermission =
    pathname === "/admin-users" || pathname === "/activity-logs"
      ? admin.data.isSuperAdmin
      : !permissionModule ||
        canAdminPerform(admin.data, permissionModule, "view");
  if (!hasPagePermission) {
    return (
      <main className="mint-pattern grid min-h-screen place-items-center px-4">
        <div role="alert" className="max-w-md rounded-lg bg-white p-6 text-center shadow-sm">
          <h1 className="text-lg font-bold text-destructive">অনুমতি নেই</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            এই মডিউলটি দেখার অনুমতি আপনার অ্যাকাউন্টে নেই।
          </p>
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-[#eafbf2] text-emerald-950">
      <div className="flex min-h-screen">
        <aside className="sticky top-0 hidden h-screen max-h-screen w-54.5 shrink-0 self-start flex-col border-r border-emerald-900/5 bg-[#e1f7eb] lg:flex">
          <div className="flex h-15 items-center px-4">
            <Brand />
          </div>
          <Separator className="bg-emerald-900/10" />
          <div className="min-h-0 flex-1 overflow-y-auto px-2.5 py-3">
            <AdminNavigation pathname={pathname} />
          </div>
          <div className="border-t border-emerald-900/5 px-4 py-3 text-[10px] text-emerald-900/60">
            ভার্সন ১.০.০ · নিরাপদ সংযোগ
          </div>
        </aside>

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
                      <Brand />
                    </SheetTitle>
                  </SheetHeader>
                  <div className="overflow-y-auto px-2.5 py-3">
                    <AdminNavigation
                      pathname={pathname}
                      onNavigate={() => setMobileOpen(false)}
                    />
                  </div>
                </SheetContent>
              </Sheet>
              <div className="hidden sm:block">
                <Brand />
              </div>
              <Separator
                orientation="vertical"
                className="mx-1 hidden h-7 sm:block"
              />
              <p className="truncate text-[11px] text-muted-foreground">
                শিক্ষাবর্ষ: {academicYearLabel}{" "}
                <span className="px-1">|</span> {today}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-1 sm:gap-2">
              <PwaInstallButton compact />
              <Tooltip>
                <TooltipTrigger
                  render={
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="বিজ্ঞপ্তি"
                    />
                  }
                >
                  <Bell />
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
                      {admin.data.name.slice(0, 1)}
                    </AvatarFallback>
                  </Avatar>
                  <span className="hidden max-w-32.5 truncate text-left text-[11px] sm:block">
                    <span className="block font-semibold">
                      {admin.data.name}
                    </span>
                    <span className="block text-[9px] text-muted-foreground">
                      অ্যাডমিন
                    </span>
                  </span>
                  <ChevronDown className="hidden size-3.5 sm:block" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuGroup>
                    <DropdownMenuLabel>{admin.data.email}</DropdownMenuLabel>
                  </DropdownMenuGroup>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => setPasswordOpen(true)}>
                    <KeyRound /> পাসওয়ার্ড পরিবর্তন
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => {
                      setSelectedAcademicYearId(
                        academicYearSettings.data?.currentAcademicYearId ?? "",
                      );
                      setAcademicYearOpen(true);
                    }}
                  >
                    <CalendarDays /> চলতি শিক্ষাবর্ষ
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
          <Dialog open={academicYearOpen} onOpenChange={setAcademicYearOpen}>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>চলতি শিক্ষাবর্ষ নির্ধারণ</DialogTitle>
              </DialogHeader>
              <div className="space-y-2 px-4 pb-2">
                <label className="block space-y-1 text-xs">
                  শিক্ষাবর্ষ
                  <select
                    value={selectedAcademicYearId}
                    onChange={(event) =>
                      setSelectedAcademicYearId(event.target.value)
                    }
                    className="h-9 w-full rounded-md border border-input bg-white px-2 text-xs"
                  >
                    <option value="">শিক্ষাবর্ষ নির্বাচন করুন</option>
                    {(academicYears.data?.data ?? []).map((year) => (
                      <option key={year.id} value={year.id}>
                        {year.name}
                      </option>
                    ))}
                  </select>
                </label>
                {updateAcademicYearSettings.isSuccess && (
                  <p className="text-[10px] text-emerald-700">
                    চলতি শিক্ষাবর্ষ হালনাগাদ হয়েছে।
                  </p>
                )}
              </div>
              <div className="flex justify-end gap-2 px-4 pb-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setAcademicYearOpen(false)}
                >
                  বন্ধ করুন
                </Button>
                <Button
                  permissionAction="update"
                  type="button"
                  disabled={
                    !canAdminPerform(admin.data, "academic-years", "update") ||
                    !selectedAcademicYearId ||
                    updateAcademicYearSettings.isPending
                  }
                  onClick={() =>
                    updateAcademicYearSettings.mutate(selectedAcademicYearId)
                  }
                >
                  বর্তমান হিসেবে সেট করুন
                </Button>
              </div>
            </DialogContent>
          </Dialog>

          <main className="mx-auto w-full max-w-[1600px] px-3 py-4 sm:px-5 lg:px-7 lg:py-5">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3 rounded-lg bg-linear-to-r from-[#d6f5e5] to-[#e9fbf2] px-4 py-4 sm:px-5">
              <div className="min-w-0">
                <div className="mb-1 flex items-center gap-2 text-[10px] text-emerald-900/60">
                  <span>ব্যবস্থাপনা</span>
                  <span>/</span>
                  <span>{title}</span>
                </div>
                <h1 className="text-lg font-bold leading-tight text-emerald-950 sm:text-xl">
                  {title}
                </h1>
                <p className="mt-1 text-[11px] text-emerald-900/65">
                  {description}
                </p>
              </div>
              {actions}
            </div>
            <AdminPermissionProvider
              admin={admin.data}
              module={permissionModule}
            >
              {children}
            </AdminPermissionProvider>
            <footer className="mt-5 border-t border-emerald-900/10 py-3 text-center text-[10px] text-muted-foreground">
              © ২০২৫ মাদরাসা তালীমুল ইসলাম <span className="px-1">·</span> সকল
              স্বত্ব সংরক্ষিত
            </footer>
          </main>
        </div>
      </div>
    </div>
  );
}
