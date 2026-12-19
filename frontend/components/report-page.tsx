"use client";

import { useMemo, useState } from "react";
import {
  BedDouble,
  Bell,
  BookOpen,
  Boxes,
  CalendarDays,
  CalendarCheck,
  ClipboardList,
  CircleDollarSign,
  CreditCard,
  Download,
  GraduationCap,
  HandCoins,
  Library,
  Printer,
  Utensils,
  UsersRound,
  Wallet,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import {
  useAllAgendas,
  useAllAssets,
  useAllClasses,
  useAllDonations,
  useAllExpenses,
  useAllExams,
  useAllExamResults,
  useAllFeePayments,
  useAllFeeStructures,
  useAllImdadMonthlyRecords,
  useAllLibraryBooks,
  useAllNotices,
  useAllStaff,
  useAllStudentHostels,
  useAllStudents,
  useAllStudentFees,
  useAllSubjects,
  useAllTeachers,
  useDailyMealAttendance,
  useImdadRoster,
  useLifetimeMemberCollections,
  useSalaries,
  useStudentAttendanceForDate,
  useTeacherAttendanceForDate,
} from "@/hooks/api-hooks";
import { getApiErrorMessage } from "@/server/api-client";
import type {
  DonationCreate,
  DonationType,
  ExpenseCreate,
  FeePaymentCreate,
  FeeStructureCreate,
  StudentFeeCreate,
} from "@/validators/finance";
import type { ExamCreate } from "@/validators/exam";
import type { StudentCreate } from "@/validators/academic";
import type { SalaryRecord } from "@/validators/salary";
import type { ImdadMonthlyRecord } from "@/validators/imdad";
import type { LifetimeMemberCollectionRecord } from "@/validators/lifetime-member";
import { exportCsv, printReport } from "@/lib/report-export";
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  FinanceMetric,
  FinanceNotice,
  formatTaka,
  localDate,
} from "@/components/finance-ui";

type PeriodMode = "today" | "day" | "week" | "this_month" | "range" | "month" | "year";
type Donation = DonationCreate & { id: string; createdAt?: string };
type Expense = ExpenseCreate & { id: string; createdAt?: string };
type Exam = ExamCreate & { id: string };
type FeePayment = FeePaymentCreate & { id: string; paidAt: string };
type StudentFee = StudentFeeCreate & { id: string };
type FeeStructure = FeeStructureCreate & { id: string };
type DailySummary = {
  date: string;
  fees: number;
  donations: number;
  memberCollections: number;
  expenses: number;
  salaries: number;
  imdad: number;
};
type CategorySummary = { source: string; category: string; count: number; amount: number };
type LedgerRow = {
  date: string;
  source: string;
  detail: string;
  income: number;
  expense: number;
};
const emptyDonations: Donation[] = [];
const emptyExpenses: Expense[] = [];
const emptyExams: Exam[] = [];
const emptyPayments: FeePayment[] = [];
const emptyStudentFees: StudentFee[] = [];
const emptyFeeStructures: FeeStructure[] = [];
const emptySalaries: SalaryRecord[] = [];
const emptyImdadRecords: ImdadMonthlyRecord[] = [];
const emptyMemberCollections: LifetimeMemberCollectionRecord[] = [];
const emptyStudents: (StudentCreate & { id: string })[] = [];

function OverviewCard({
  title,
  value,
  detail,
  icon: Icon,
}: {
  title: string;
  value: string;
  detail: string;
  icon: LucideIcon;
}) {
  return (
    <Card className="rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
      <CardContent className="flex items-start justify-between gap-2 p-3">
        <div className="min-w-0">
          <p className="text-[10px] text-muted-foreground">{title}</p>
          <p className="mt-1 text-lg font-bold text-emerald-950">{value}</p>
          <p className="text-[9px] text-muted-foreground">{detail}</p>
        </div>
        <span className="grid size-7 shrink-0 place-items-center rounded-md bg-emerald-100 text-primary">
          <Icon className="size-4" aria-hidden="true" />
        </span>
      </CardContent>
    </Card>
  );
}

const donationLabels: Record<DonationType, string> = {
  zakat: "যাকাত",
  sadaqah: "সদকা",
  lillah: "লিল্লাহ",
  construction: "নির্মাণ",
  general: "সাধারণ",
  member_fee: "সদস্য ফি",
};
const feeLabels: Record<FeeStructureCreate["feeType"], string> = {
  admission: "ভর্তি ফি",
  monthly: "মাসিক ফি",
  hostel: "হোস্টেল ফি",
  exam: "পরীক্ষার ফি",
  other: "অন্যান্য ফি",
};
const expenseLabels: Record<ExpenseCreate["category"], string> = {
  salary: "বেতন",
  food: "খাবার",
  utility: "ইউটিলিটি",
  maintenance: "রক্ষণাবেক্ষণ",
  office: "অফিস",
  matbakh: "মাতবাখ",
  abashon: "আবাসন",
  owajifa: "ওয়াজিফা",
  shikkha_unnoyon: "শিক্ষা উন্নয়ন",
  onushthan: "অনুষ্ঠান",
  procharona: "প্রচারণা",
  appayon: "আপ্যায়ন",
  jatayat: "যাতায়াত",
  other: "অন্যান্য",
};

function weekBounds(date: Date) {
  const start = new Date(date);
  start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  return { start: localDate(start), end: localDate(end) };
}

function monthBounds(value: string) {
  if (!/^\d{4}-\d{2}$/.test(value)) return null;
  const [year, month] = value.split("-").map(Number);
  if (month < 1 || month > 12) return null;
  return { start: `${value}-01`, end: localDate(new Date(year, month, 0)) };
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("bn-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(`${value}T00:00:00`));
}

export function ReportPage() {
  const today = localDate();
  const [period, setPeriod] = useState<PeriodMode>("this_month");
  const [selectedDate, setSelectedDate] = useState(today);
  const [fromDate, setFromDate] = useState(today);
  const [toDate, setToDate] = useState(today);
  const [selectedMonth, setSelectedMonth] = useState(today.slice(0, 7));
  const [selectedYear, setSelectedYear] = useState(today.slice(0, 4));

  const donations = useAllDonations();
  const expenses = useAllExpenses();
  const exams = useAllExams();
  const examResults = useAllExamResults();
  const payments = useAllFeePayments();
  const studentFees = useAllStudentFees();
  const feeStructures = useAllFeeStructures();
  const students = useAllStudents();
  const teachers = useAllTeachers();
  const staff = useAllStaff();
  const classes = useAllClasses();
  const subjects = useAllSubjects();
  const agendas = useAllAgendas();
  const assets = useAllAssets();
  const libraryBooks = useAllLibraryBooks();
  const notices = useAllNotices();
  const hostels = useAllStudentHostels();
  const imdadRecords = useAllImdadMonthlyRecords();
  const imdadRoster = useImdadRoster();
  const salaries = useSalaries();
  const memberCollections = useLifetimeMemberCollections();
  const studentAttendance = useStudentAttendanceForDate({ date: today });
  const teacherAttendance = useTeacherAttendanceForDate({ date: today });
  const meals = useDailyMealAttendance(today, null);

  const donationRows = (donations.data?.data ?? emptyDonations) as Donation[];
  const expenseRows = (expenses.data?.data ?? emptyExpenses) as Expense[];
  const examRows = (exams.data?.data ?? emptyExams) as Exam[];
  const paymentRows = (payments.data?.data ?? emptyPayments) as FeePayment[];
  const studentFeeRows = (studentFees.data?.data ?? emptyStudentFees) as StudentFee[];
  const feeStructureRows = (feeStructures.data?.data ?? emptyFeeStructures) as FeeStructure[];
  const salaryRows = salaries.data ?? emptySalaries;
  const imdadRecordRows = (imdadRecords.data?.data ?? emptyImdadRecords) as ImdadMonthlyRecord[];
  const memberCollectionRows = memberCollections.data ?? emptyMemberCollections;
  const studentRows = students.data?.data ?? emptyStudents;
  const teacherRows = teachers.data?.data ?? [];
  const staffRows = staff.data?.data ?? [];
  const classRows = classes.data?.data ?? [];
  const subjectRows = subjects.data?.data ?? [];
  const agendaRows = agendas.data?.data ?? [];
  const assetRows = assets.data?.data ?? [];
  const libraryRows = libraryBooks.data?.data ?? [];
  const noticeRows = notices.data?.data ?? [];
  const hostelRows = hostels.data?.data ?? [];
  const activeImdadRoster = (imdadRoster.data ?? []).filter(
    (student) => student.isActive,
  );
  const studentAttendanceRows = studentAttendance.data?.data ?? [];
  const teacherAttendanceRows = teacherAttendance.data?.data ?? [];
  const mealRows = meals.data ?? [];
  const activeStudents = studentRows.filter((student) => student.isActive);
  const activeTeachers = teacherRows.filter((teacher) => teacher.isActive);
  const activeStaff = staffRows.filter((person) => person.isActive);
  const residents = activeStudents.filter(
    (student) => student.residentialType === "residential",
  );
  const activeHostelAllocations = hostelRows.filter(
    (allocation) => allocation.isActive,
  );
  const activeAgendaRows = agendaRows.filter(
    (agenda) => agenda.status === "pending" || agenda.status === "in_progress",
  );
  const assetQuantity = assetRows.reduce(
    (sum, asset) =>
      sum + asset.activeQuantity + asset.inactiveQuantity + asset.repairableQuantity,
    0,
  );
  const libraryCopies = libraryRows.reduce(
    (sum, book) => sum + book.activeCopies + book.inactiveCopies,
    0,
  );
  const studentFeeMap = useMemo(
    () => new Map(studentFeeRows.map((row) => [row.id, row])),
    [studentFeeRows],
  );
  const feeStructureMap = useMemo(
    () => new Map(feeStructureRows.map((row) => [row.id, row])),
    [feeStructureRows],
  );
  const examMap = useMemo(
    () => new Map(examRows.map((exam) => [exam.id, exam])),
    [examRows],
  );
  const studentMap = useMemo(
    () => new Map(studentRows.map((student) => [student.id, student])),
    [studentRows],
  );
  const dateBounds = useMemo(() => {
    switch (period) {
      case "today":
        return { start: today, end: today };
      case "day":
        return selectedDate ? { start: selectedDate, end: selectedDate } : null;
      case "week":
        return weekBounds(new Date());
      case "this_month":
        return monthBounds(today.slice(0, 7));
      case "range":
        return fromDate && toDate && fromDate <= toDate
          ? { start: fromDate, end: toDate }
          : null;
      case "month":
        return monthBounds(selectedMonth);
      case "year":
        return /^\d{4}$/.test(selectedYear)
          ? { start: `${selectedYear}-01-01`, end: `${selectedYear}-12-31` }
          : null;
    }
  }, [period, today, selectedDate, fromDate, toDate, selectedMonth, selectedYear]);
  const rangeError = period === "range" && (!fromDate || !toDate || fromDate > toDate);
  const periodLabel =
    period === "today" ? "আজকের হিসাব" :
    period === "day" ? (selectedDate ? formatDate(selectedDate) : "তারিখ নির্বাচন করুন") :
    period === "week" ? "এই সপ্তাহ" :
    period === "this_month" ? "এই মাস" :
    period === "range" ? `${fromDate ? formatDate(fromDate) : "—"} – ${toDate ? formatDate(toDate) : "—"}` :
    period === "month" ? selectedMonth : `${selectedYear} সাল`;

  const report = useMemo(() => {
    const daily = new Map<string, DailySummary>();
    const incomeCategories = new Map<string, CategorySummary>();
    const expenseCategories = new Map<string, CategorySummary>();
    const ledger: LedgerRow[] = [];
    const getDay = (date: string) => {
      let row = daily.get(date);
      if (!row) {
        row = {
          date,
          fees: 0,
          donations: 0,
          memberCollections: 0,
          expenses: 0,
          salaries: 0,
          imdad: 0,
        };
        daily.set(date, row);
      }
      return row;
    };
    const inRange = (value?: string) => {
      const date = value?.slice(0, 10);
      return Boolean(date && dateBounds && !rangeError && date >= dateBounds.start && date <= dateBounds.end);
    };
    const addCategory = (
      map: Map<string, CategorySummary>,
      source: string,
      category: string,
      amount: number,
    ) => {
      const key = `${source}:${category}`;
      const row = map.get(key) ?? { source, category, count: 0, amount: 0 };
      row.count += 1;
      row.amount += amount;
      map.set(key, row);
    };

    let feeTotal = 0;
    for (const payment of paymentRows) {
      if (!inRange(payment.paidAt)) continue;
      const amount = Number(payment.amount);
      const due = studentFeeMap.get(payment.studentFeeId);
      const structure =
        due?.feeStructureId
          ? feeStructureMap.get(due.feeStructureId)
          : undefined;
      const feeType = due?.feeType ?? structure?.feeType;
      const detail = due?.feeMonth
        ? ` · ${due.feeMonth}`
        : due?.examId
          ? ` · ${examMap.get(due.examId)?.name ?? "পরীক্ষা"}`
          : "";
      feeTotal += amount;
      getDay(payment.paidAt.slice(0, 10)).fees += amount;
      const student = due ? studentMap.get(due.studentId) : undefined;
      ledger.push({
        date: payment.paidAt.slice(0, 10),
        source: "ফি আদায়",
        detail: `${student?.nameBn || student?.name || "শিক্ষার্থী তথ্য নেই"} · ${feeType ? feeLabels[feeType] : "ফি"}${detail}`,
        income: amount,
        expense: 0,
      });
      addCategory(
        incomeCategories,
        "ফি",
        feeType ? `${feeLabels[feeType]}${detail}` : "ফি (তথ্য নেই)",
        amount,
      );
    }

    let donationTotal = 0;
    for (const donation of donationRows) {
      const receivedAt = donation.receivedAt ?? donation.createdAt;
      const receivedDate = receivedAt?.slice(0, 10);
      if (!receivedDate || !inRange(receivedDate)) continue;
      const amount = Number(donation.amount);
      donationTotal += amount;
      getDay(receivedDate).donations += amount;
      ledger.push({
        date: receivedDate,
        source: "অনুদান",
        detail: `${donation.donorName} · ${donationLabels[donation.donationType]}`,
        income: amount,
        expense: 0,
      });
      addCategory(incomeCategories, "অনুদান", donationLabels[donation.donationType], amount);
    }

    let memberCollectionTotal = 0;
    for (const collection of memberCollectionRows) {
      if (!inRange(collection.receivedAt)) continue;
      const amount = Number(collection.totalAmount);
      memberCollectionTotal += amount;
      getDay(collection.receivedAt.slice(0, 10)).memberCollections += amount;
      ledger.push({
        date: collection.receivedAt.slice(0, 10),
        source: "আজীবন সদস্য চাঁদা",
        detail: `${collection.member.name} · ${collection.invoiceNumber} · ${collection.contributions.map(({ month }) => month).join(", ")}`,
        income: amount,
        expense: 0,
      });
      addCategory(incomeCategories, "আজীবন সদস্য চাঁদা", "সদস্য চাঁদা", amount);
    }

    let expenseTotal = 0;
    for (const expense of expenseRows) {
      if (!inRange(expense.expenseDate)) continue;
      const isRecordedSalaryPayment = Boolean(
        expense.category === "salary" &&
          expense.teacherId &&
          expense.salaryMonth &&
          salaryRows.some(
            (salary) =>
              salary.recipientType === "teacher" &&
              salary.teacherId === expense.teacherId &&
              salary.salaryMonth === expense.salaryMonth &&
              salary.paymentDate.slice(0, 10) === expense.expenseDate.slice(0, 10),
          ),
      );
      if (isRecordedSalaryPayment) continue;
      const amount = Number(expense.amount);
      expenseTotal += amount;
      getDay(expense.expenseDate.slice(0, 10)).expenses += amount;
      ledger.push({
        date: expense.expenseDate.slice(0, 10),
        source: "ব্যয়",
        detail: `${expense.title || expenseLabels[expense.category]} · ${expenseLabels[expense.category]}`,
        income: 0,
        expense: amount,
      });
      addCategory(expenseCategories, "ব্যয়", expenseLabels[expense.category], amount);
    }

    let salaryTotal = 0;
    for (const salary of salaryRows) {
      if (!inRange(salary.paymentDate)) continue;
      const amount = Number(salary.totalPaid);
      salaryTotal += amount;
      getDay(salary.paymentDate.slice(0, 10)).salaries += amount;
      const recipient =
        salary.recipientType === "teacher"
          ? salary.teacher?.nameBn || salary.teacher?.name || "শিক্ষক"
          : salary.staff?.name || "স্টাফ";
      ledger.push({
        date: salary.paymentDate.slice(0, 10),
        source: "বেতন",
        detail: `${recipient} · ${salary.salaryMonth}${salary.voucherNumber ? ` · ভাউচার ${salary.voucherNumber}` : ""}`,
        income: 0,
        expense: amount,
      });
      addCategory(expenseCategories, "বেতন", salary.recipientType === "teacher" ? "শিক্ষক" : "স্টাফ", amount);
    }

    let imdadTotal = 0;
    for (const record of imdadRecordRows) {
      if (!inRange(record.receivedDate)) continue;
      const amount = Number(record.amountReceived) + Number(record.extraCostAmount);
      imdadTotal += amount;
      getDay(record.receivedDate).imdad += amount;
      const imdadStudent = imdadRoster.data?.find(
        (student) => student.studentId === record.studentId,
      );
      ledger.push({
        date: record.receivedDate,
        source: "ইমদাদ",
        detail: `${imdadStudent?.student.nameBn || imdadStudent?.student.name || "শিক্ষার্থী তথ্য নেই"} · ${record.month.slice(0, 7)}`,
        income: 0,
        expense: amount,
      });
      addCategory(expenseCategories, "ইমদাদ", "ইমদাদী তলাবা", amount);
    }

    const dailyRows = [...daily.values()].sort((a, b) => a.date.localeCompare(b.date));
    const categoryRows = [...incomeCategories.values()].sort(
      (a, b) => a.source.localeCompare(b.source) || a.category.localeCompare(b.category, "bn"),
    );
    const expenseCategoryRows = [...expenseCategories.values()].sort((a, b) => b.amount - a.amount);
    return {
      feeTotal,
      donationTotal,
      memberCollectionTotal,
      incomeTotal: feeTotal + donationTotal + memberCollectionTotal,
      expenseTotal: expenseTotal + salaryTotal + imdadTotal,
      recordedExpenses: expenseTotal,
      salaryTotal,
      imdadTotal,
      balance: feeTotal + donationTotal + memberCollectionTotal - expenseTotal - salaryTotal - imdadTotal,
      dailyRows,
      categoryRows,
      expenseCategoryRows,
      ledgerRows: ledger.sort((a, b) => b.date.localeCompare(a.date)),
    };
  }, [
    paymentRows,
    donationRows,
    expenseRows,
    salaryRows,
    imdadRecordRows,
    memberCollectionRows,
    studentFeeMap,
    feeStructureMap,
    examMap,
    studentMap,
    imdadRoster.data,
    dateBounds,
    rangeError,
  ]);

  const reportQueries = [
    donations,
    expenses,
    exams,
    examResults,
    payments,
    studentFees,
    feeStructures,
    students,
    teachers,
    staff,
    classes,
    subjects,
    agendas,
    assets,
    libraryBooks,
    notices,
    hostels,
    imdadRecords,
    imdadRoster,
    salaries,
    memberCollections,
    studentAttendance,
    teacherAttendance,
    meals,
  ];
  const loading = reportQueries.some((query) => query.isPending);
  const error = reportQueries.find((query) => query.error)?.error;
  const dailyHeaders = [
    "তারিখ",
    "ফি আদায়",
    "সাধারণ অনুদান",
    "আজীবন সদস্য চাঁদা",
    "মোট আয়",
    "অন্যান্য ব্যয়",
    "বেতন",
    "ইমদাদ",
    "মোট ব্যয়",
    "নিট",
  ];
  const dailyReportRows = report.dailyRows.map((row) => [
    formatDate(row.date),
    formatTaka(row.fees),
    formatTaka(row.donations),
    formatTaka(row.memberCollections),
    formatTaka(row.fees + row.donations + row.memberCollections),
    formatTaka(row.expenses),
    formatTaka(row.salaries),
    formatTaka(row.imdad),
    formatTaka(row.expenses + row.salaries + row.imdad),
    formatTaka(
      row.fees +
        row.donations +
        row.memberCollections -
        row.expenses -
        row.salaries -
        row.imdad,
    ),
  ]);
  const paidByFee = paymentRows.reduce((totals, payment) => {
    totals.set(
      payment.studentFeeId,
      (totals.get(payment.studentFeeId) ?? 0) + Number(payment.amount),
    );
    return totals;
  }, new Map<string, number>());
  const outstandingStudentFees = studentFeeRows.reduce(
    (sum, fee) =>
      fee.dueDate <= today
        ? sum + Math.max(Number(fee.amount) - (paidByFee.get(fee.id) ?? 0), 0)
        : sum,
    0,
  );
  const outstandingSalaries = salaryRows.reduce(
    (sum, salary) => sum + Number(salary.balance),
    0,
  );
  const selectedPeriodExams = examRows.filter((exam) => {
    const date = exam.examDate.slice(0, 10);
    return Boolean(
      dateBounds && !rangeError && date >= dateBounds.start && date <= dateBounds.end,
    );
  }).length;
  const mealCounts = {
    breakfast: mealRows.filter((row) => row.breakfast === "eaten").length,
    lunch: mealRows.filter((row) => row.lunch === "eaten").length,
    dinner: mealRows.filter((row) => row.dinner === "eaten").length,
  };
  const ledgerHeaders = ["তারিখ", "ধরন", "বিবরণ", "আয়", "ব্যয়", "নিট"];
  const ledgerReportRows = report.ledgerRows.map((row) => [
    formatDate(row.date),
    row.source,
    row.detail,
    formatTaka(row.income),
    formatTaka(row.expense),
    formatTaka(row.income - row.expense),
  ]);
  const overviewCount = (value: number) =>
    loading || error ? "—" : value.toLocaleString("bn-BD");

  return (
    <>
      <section className="mb-3 grid grid-cols-2 gap-2 md:grid-cols-3 xl:grid-cols-7">
        <FinanceMetric title="মোট আয়" value={loading || error ? "—" : formatTaka(report.incomeTotal)} detail={periodLabel} icon={CircleDollarSign} />
        <FinanceMetric title="ফি আদায়" value={loading || error ? "—" : formatTaka(report.feeTotal)} detail="নির্বাচিত সময়ের ফি পেমেন্ট" icon={CreditCard} />
        <FinanceMetric title="সাধারণ অনুদান" value={loading || error ? "—" : formatTaka(report.donationTotal)} detail="নির্বাচিত সময়ের অনুদান" icon={HandCoins} />
        <FinanceMetric title="আজীবন সদস্য চাঁদা" value={loading || error ? "—" : formatTaka(report.memberCollectionTotal)} detail="নির্বাচিত সময়ের collection" icon={HandCoins} />
        <FinanceMetric title="মোট ব্যয়" value={loading || error ? "—" : formatTaka(report.expenseTotal)} detail="নির্বাচিত সময়ের ব্যয়" icon={Wallet} tone="red" />
        <FinanceMetric title="বেতন পরিশোধ" value={loading || error ? "—" : formatTaka(report.salaryTotal)} detail="শিক্ষক ও স্টাফ" icon={Wallet} tone="red" />
        <FinanceMetric title="ইমদাদ বিতরণ" value={loading || error ? "—" : formatTaka(report.imdadTotal)} detail="সহায়তা ও অতিরিক্ত ব্যয়" icon={HandCoins} tone="red" />
        <FinanceMetric title="নিট উদ্বৃত্ত" value={loading || error ? "—" : formatTaka(report.balance)} detail="মোট আয় − মোট ব্যয়" icon={CircleDollarSign} tone={report.balance < 0 ? "red" : "green"} />
      </section>

      <Card className="mb-3 rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
        <CardContent className="space-y-3 p-3 sm:p-4">
          <div>
            <h2 className="text-sm font-bold">মাদরাসার সামগ্রিক চিত্র</h2>
            <p className="text-[10px] text-muted-foreground">
              বর্তমান জনবল, শিক্ষা কার্যক্রম, সম্পদ ও আজকের উপস্থিতির সারাংশ
            </p>
          </div>
          <section className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-6">
            <OverviewCard title="শিক্ষার্থী" value={`${overviewCount(activeStudents.length)} / ${overviewCount(studentRows.length)}`} detail="সক্রিয় / মোট" icon={GraduationCap} />
            <OverviewCard title="শিক্ষক" value={`${overviewCount(activeTeachers.length)} / ${overviewCount(teacherRows.length)}`} detail="সক্রিয় / মোট" icon={UsersRound} />
            <OverviewCard title="স্টাফ" value={`${overviewCount(activeStaff.length)} / ${overviewCount(staffRows.length)}`} detail="সক্রিয় / মোট" icon={UsersRound} />
            <OverviewCard title="ক্লাস ও বিষয়" value={`${overviewCount(classRows.length)} / ${overviewCount(subjectRows.length)}`} detail="ক্লাস / বিষয়" icon={BookOpen} />
            <OverviewCard title="আবাসিক শিক্ষার্থী" value={overviewCount(residents.length)} detail={`${overviewCount(activeHostelAllocations.length)}টি সক্রিয় কক্ষ বরাদ্দ`} icon={BedDouble} />
            <OverviewCard title="ইমদাদী শিক্ষার্থী" value={overviewCount(activeImdadRoster.length)} detail="সক্রিয় সহায়তা তালিকা" icon={HandCoins} />
            <OverviewCard title="আজকের ছাত্র হাজিরা" value={`${overviewCount(studentAttendanceRows.filter((row) => row.status === "present").length)} / ${overviewCount(studentAttendanceRows.length)}`} detail="উপস্থিত / রেকর্ড" icon={CalendarCheck} />
            <OverviewCard title="আজকের শিক্ষক হাজিরা" value={`${overviewCount(teacherAttendanceRows.filter((row) => row.status === "present").length)} / ${overviewCount(teacherAttendanceRows.length)}`} detail="উপস্থিত / রেকর্ড" icon={CalendarCheck} />
            <OverviewCard title="আজকের খাবার" value={overviewCount(mealCounts.breakfast + mealCounts.lunch + mealCounts.dinner)} detail={loading || error ? "তথ্য লোড হচ্ছে" : `সকাল ${mealCounts.breakfast} · দুপুর ${mealCounts.lunch} · রাত ${mealCounts.dinner}`} icon={Utensils} />
            <OverviewCard title="পরীক্ষা" value={overviewCount(selectedPeriodExams)} detail={`${periodLabel} সময়ে`} icon={ClipboardList} />
            <OverviewCard title="চলমান Agenda" value={overviewCount(activeAgendaRows.length)} detail={`${overviewCount(agendaRows.length)}টি মোট এজেন্ডা`} icon={CalendarDays} />
            <OverviewCard title="লাইব্রেরি" value={overviewCount(libraryRows.length)} detail={`${overviewCount(libraryCopies)}টি বইয়ের কপি`} icon={Library} />
            <OverviewCard title="সম্পদ" value={overviewCount(assetRows.length)} detail={`${overviewCount(assetQuantity)}টি মোট সামগ্রী`} icon={Boxes} />
            <OverviewCard title="পরীক্ষার ফলাফল" value={overviewCount(examResults.data?.data.length ?? 0)} detail="সংরক্ষিত ফলাফল রেকর্ড" icon={ClipboardList} />
            <OverviewCard title="বকেয়া ছাত্র ফি" value={loading || error ? "—" : formatTaka(outstandingStudentFees)} detail="আজ পর্যন্ত পরিশোধযোগ্য বকেয়া" icon={CreditCard} />
            <OverviewCard title="বকেয়া বেতন" value={loading || error ? "—" : formatTaka(outstandingSalaries)} detail="বেতন রেকর্ডের অবশিষ্ট" icon={Wallet} />
            <OverviewCard title="সক্রিয় নোটিশ" value={overviewCount(noticeRows.filter((notice) => notice.isActive).length)} detail={`${overviewCount(noticeRows.length)}টি মোট নোটিশ`} icon={Bell} />
          </section>
        </CardContent>
      </Card>

      <Card className="mb-3 rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
        <CardContent className="space-y-3 p-3 sm:p-4">
          <div className="flex items-center gap-2">
            <CalendarDays className="size-4 text-primary" />
            <h2 className="text-sm font-bold">সময় নির্বাচন</h2>
          </div>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-[minmax(190px,240px)_1fr]">
            <Select value={period} onValueChange={(value) => value && setPeriod(value as PeriodMode)}>
              <SelectTrigger aria-label="রিপোর্টের সময় নির্বাচন" className="h-9 bg-white text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="today">আজ</SelectItem>
                <SelectItem value="day">নির্দিষ্ট দিন</SelectItem>
                <SelectItem value="week">এই সপ্তাহ</SelectItem>
                <SelectItem value="this_month">এই মাস</SelectItem>
                <SelectItem value="range">তারিখ থেকে তারিখ</SelectItem>
                <SelectItem value="month">মাস অনুযায়ী</SelectItem>
                <SelectItem value="year">বছর অনুযায়ী</SelectItem>
              </SelectContent>
            </Select>
            {period === "day" ? (
              <Input type="date" value={selectedDate} onChange={(event) => setSelectedDate(event.target.value)} aria-label="রিপোর্টের দিন" className="h-9 bg-white text-xs" />
            ) : period === "range" ? (
              <div className="grid gap-2 sm:grid-cols-2">
                <label className="space-y-1 text-[10px] text-muted-foreground">শুরুর তারিখ<Input type="date" value={fromDate} max={toDate || undefined} onChange={(event) => setFromDate(event.target.value)} aria-label="শুরুর তারিখ" className="h-9 bg-white text-xs" /></label>
                <label className="space-y-1 text-[10px] text-muted-foreground">শেষ তারিখ<Input type="date" value={toDate} min={fromDate || undefined} onChange={(event) => setToDate(event.target.value)} aria-label="শেষ তারিখ" className="h-9 bg-white text-xs" /></label>
              </div>
            ) : period === "month" ? (
              <Input type="month" value={selectedMonth} onChange={(event) => setSelectedMonth(event.target.value)} aria-label="রিপোর্টের মাস" className="h-9 bg-white text-xs" />
            ) : period === "year" ? (
              <Input type="number" min="1900" max="2200" value={selectedYear} onChange={(event) => setSelectedYear(event.target.value)} aria-label="রিপোর্টের বছর" className="h-9 bg-white text-xs" />
            ) : (
              <p className="flex items-center text-xs text-muted-foreground">{periodLabel}</p>
            )}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            {period === "range" && (!dateBounds || fromDate > toDate) ? (
              <FinanceNotice error message="সঠিক শুরুর ও শেষ তারিখ নির্বাচন করুন।" />
            ) : (
              <p className="text-[10px] text-muted-foreground">হিসাবের সময়: {periodLabel}</p>
            )}
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={loading || Boolean(error) || !dateBounds}
                onClick={() => exportCsv("financial-report.csv", dailyHeaders, report.dailyRows.map((row) => [
                  row.date,
                  row.fees,
                  row.donations,
                  row.memberCollections,
                  row.fees + row.donations + row.memberCollections,
                  row.expenses,
                  row.salaries,
                  row.imdad,
                  row.expenses + row.salaries + row.imdad,
                  row.fees + row.donations + row.memberCollections - row.expenses - row.salaries - row.imdad,
                ]))}
              ><Download /> দিনভিত্তিক CSV</Button>
              <Button
                variant="outline"
                size="sm"
                disabled={loading || Boolean(error) || !dateBounds}
                onClick={() =>
                  exportCsv(
                    "financial-transactions.csv",
                    ledgerHeaders,
                    report.ledgerRows.map((row) => [
                      row.date,
                      row.source,
                      row.detail,
                      row.income,
                      row.expense,
                      row.income - row.expense,
                    ]),
                  )
                }
              ><Download /> লেনদেন CSV</Button>
              <Button
                variant="outline"
                size="sm"
                disabled={loading || Boolean(error) || !dateBounds}
                onClick={() => printReport("আয়-ব্যয়ের রিপোর্ট", dailyHeaders, dailyReportRows, {
                  summary: [
                    { label: "সময়", value: periodLabel },
                    { label: "মোট আয়", value: formatTaka(report.incomeTotal) },
                    { label: "মোট ব্যয়", value: formatTaka(report.expenseTotal) },
                    { label: "নিট উদ্বৃত্ত", value: formatTaka(report.balance) },
                  ],
                })}
              ><Printer /> দিনভিত্তিক প্রিন্ট</Button>
              <Button
                variant="outline"
                size="sm"
                disabled={loading || Boolean(error) || !dateBounds}
                onClick={() =>
                  printReport("লেনদেনভিত্তিক আয়-ব্যয় রিপোর্ট", ledgerHeaders, ledgerReportRows, {
                    summary: [
                      { label: "সময়", value: periodLabel },
                      { label: "মোট আয়", value: formatTaka(report.incomeTotal) },
                      { label: "মোট ব্যয়", value: formatTaka(report.expenseTotal) },
                      { label: "নিট উদ্বৃত্ত", value: formatTaka(report.balance) },
                    ],
                    pageSize: "A4 landscape",
                  })
                }
              ><Printer /> লেনদেন প্রিন্ট</Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {error && <div className="mb-3"><FinanceNotice error message={getApiErrorMessage(error)} /></div>}
      {loading ? (
        <Card className="rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5"><CardContent className="py-12 text-center text-xs text-muted-foreground">আয়-ব্যয়ের তথ্য লোড হচ্ছে…</CardContent></Card>
      ) : error ? (
        <Card className="rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5"><CardContent className="py-12 text-center text-xs text-muted-foreground">সম্পূর্ণ রিপোর্ট দেখাতে প্রয়োজনীয় আর্থিক তথ্য লোড করা যায়নি।</CardContent></Card>
      ) : !dateBounds ? (
        <Card className="rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5"><CardContent className="py-12 text-center text-xs text-muted-foreground">তারিখের সীমা ঠিক করলে রিপোর্ট দেখা যাবে।</CardContent></Card>
      ) : (
        <>
          <section className="mb-3 grid gap-3 lg:grid-cols-2">
            <Card className="rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
              <CardContent className="space-y-3 p-3 sm:p-4">
                <div><h2 className="text-sm font-bold">আয়ের উৎসভিত্তিক হিসাব</h2><p className="text-[10px] text-muted-foreground">ফি, সাধারণ অনুদান ও আজীবন সদস্য চাঁদা অনুযায়ী</p></div>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader><TableRow><TableHead>উৎস</TableHead><TableHead>খাত</TableHead><TableHead className="text-right">লেনদেন</TableHead><TableHead className="text-right">পরিমাণ</TableHead></TableRow></TableHeader>
                    <TableBody>
                      {report.categoryRows.length === 0 ? <TableRow><TableCell colSpan={4} className="py-8 text-center text-xs text-muted-foreground">এই সময়ে কোনো আয় নেই।</TableCell></TableRow> :
                        report.categoryRows.map((row) => <TableRow key={`${row.source}-${row.category}`}><TableCell className="text-xs">{row.source}</TableCell><TableCell className="text-xs font-medium">{row.category}</TableCell><TableCell className="text-right text-xs">{row.count.toLocaleString("bn-BD")}</TableCell><TableCell className="whitespace-nowrap text-right text-xs font-semibold">{formatTaka(row.amount)}</TableCell></TableRow>)}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
              <CardContent className="space-y-3 p-3 sm:p-4">
                <div><h2 className="text-sm font-bold">ব্যয়ের খাতভিত্তিক হিসাব</h2><p className="text-[10px] text-muted-foreground">সাধারণ ব্যয়, বেতন ও ইমদাদ বিতরণসহ</p></div>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader><TableRow><TableHead>ব্যয়ের খাত</TableHead><TableHead className="text-right">লেনদেন</TableHead><TableHead className="text-right">পরিমাণ</TableHead></TableRow></TableHeader>
                    <TableBody>
                      {report.expenseCategoryRows.length === 0 ? <TableRow><TableCell colSpan={3} className="py-8 text-center text-xs text-muted-foreground">এই সময়ে কোনো ব্যয় নেই।</TableCell></TableRow> :
                        report.expenseCategoryRows.map((row) => <TableRow key={row.category}><TableCell className="text-xs font-medium">{row.category}</TableCell><TableCell className="text-right text-xs">{row.count.toLocaleString("bn-BD")}</TableCell><TableCell className="whitespace-nowrap text-right text-xs font-semibold">{formatTaka(row.amount)}</TableCell></TableRow>)}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </section>

          <Card className="rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
            <CardContent className="space-y-3 p-3 sm:p-4">
              <div className="flex flex-wrap items-end justify-between gap-2">
                <div><h2 className="text-sm font-bold">দিনভিত্তিক আয়-ব্যয়</h2><p className="text-[10px] text-muted-foreground">{periodLabel} · প্রতিটি সংগ্রহ ও ব্যয়ের তারিখভিত্তিক হিসাব</p></div>
                <p className="text-[10px] text-muted-foreground">মোট {report.dailyRows.length.toLocaleString("bn-BD")}টি দিনের রেকর্ড</p>
              </div>
              <div className="max-h-[560px] overflow-auto">
                <Table>
                  <TableHeader><TableRow><TableHead>তারিখ</TableHead><TableHead className="text-right">ফি</TableHead><TableHead className="text-right">অনুদান</TableHead><TableHead className="text-right">সদস্য চাঁদা</TableHead><TableHead className="text-right">মোট আয়</TableHead><TableHead className="text-right">অন্যান্য ব্যয়</TableHead><TableHead className="text-right">বেতন</TableHead><TableHead className="text-right">ইমদাদ</TableHead><TableHead className="text-right">মোট ব্যয়</TableHead><TableHead className="text-right">নিট</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {report.dailyRows.length === 0 ? <TableRow><TableCell colSpan={10} className="py-10 text-center text-xs text-muted-foreground">এই সময়সীমায় কোনো আয় বা ব্যয়ের লেনদেন নেই।</TableCell></TableRow> :
                      report.dailyRows.map((row) => <TableRow key={row.date}>
                        <TableCell className="whitespace-nowrap text-xs font-medium">{formatDate(row.date)}</TableCell>
                        <TableCell className="whitespace-nowrap text-right text-xs">{formatTaka(row.fees)}</TableCell>
                        <TableCell className="whitespace-nowrap text-right text-xs">{formatTaka(row.donations)}</TableCell>
                        <TableCell className="whitespace-nowrap text-right text-xs">{formatTaka(row.memberCollections)}</TableCell>
                        <TableCell className="whitespace-nowrap text-right text-xs font-semibold">{formatTaka(row.fees + row.donations + row.memberCollections)}</TableCell>
                        <TableCell className="whitespace-nowrap text-right text-xs">{formatTaka(row.expenses)}</TableCell>
                        <TableCell className="whitespace-nowrap text-right text-xs">{formatTaka(row.salaries)}</TableCell>
                        <TableCell className="whitespace-nowrap text-right text-xs">{formatTaka(row.imdad)}</TableCell>
                        <TableCell className="whitespace-nowrap text-right text-xs">{formatTaka(row.expenses + row.salaries + row.imdad)}</TableCell>
                        <TableCell className={`whitespace-nowrap text-right text-xs font-semibold ${row.fees + row.donations + row.memberCollections - row.expenses - row.salaries - row.imdad < 0 ? "text-rose-700" : "text-emerald-800"}`}>{formatTaka(row.fees + row.donations + row.memberCollections - row.expenses - row.salaries - row.imdad)}</TableCell>
                      </TableRow>)}
                    {report.dailyRows.length > 0 && <TableRow className="bg-emerald-50 font-bold">
                      <TableCell className="text-xs">সর্বমোট</TableCell>
                      <TableCell className="whitespace-nowrap text-right text-xs">{formatTaka(report.feeTotal)}</TableCell>
                      <TableCell className="whitespace-nowrap text-right text-xs">{formatTaka(report.donationTotal)}</TableCell>
                      <TableCell className="whitespace-nowrap text-right text-xs">{formatTaka(report.memberCollectionTotal)}</TableCell>
                      <TableCell className="whitespace-nowrap text-right text-xs">{formatTaka(report.incomeTotal)}</TableCell>
                      <TableCell className="whitespace-nowrap text-right text-xs">{formatTaka(report.recordedExpenses)}</TableCell>
                      <TableCell className="whitespace-nowrap text-right text-xs">{formatTaka(report.salaryTotal)}</TableCell>
                      <TableCell className="whitespace-nowrap text-right text-xs">{formatTaka(report.imdadTotal)}</TableCell>
                      <TableCell className="whitespace-nowrap text-right text-xs">{formatTaka(report.expenseTotal)}</TableCell>
                      <TableCell className="whitespace-nowrap text-right text-xs">{formatTaka(report.balance)}</TableCell>
                    </TableRow>}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>

          <Card className="mt-3 rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
            <CardContent className="space-y-3 p-3 sm:p-4">
              <div>
                <h2 className="text-sm font-bold">লেনদেনভিত্তিক হিসাব</h2>
                <p className="text-[10px] text-muted-foreground">
                  নির্বাচিত সময়ের প্রতিটি ফি, অনুদান, সদস্য চাঁদা, ব্যয়, বেতন ও ইমদাদ লেনদেন
                </p>
              </div>
              <div className="max-h-[560px] overflow-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>তারিখ</TableHead>
                      <TableHead>ধরন</TableHead>
                      <TableHead>বিবরণ</TableHead>
                      <TableHead className="text-right">আয়</TableHead>
                      <TableHead className="text-right">ব্যয়</TableHead>
                      <TableHead className="text-right">নিট</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {report.ledgerRows.length === 0 ? (
                      <TableRow>
                        <TableCell
                          colSpan={6}
                          className="py-10 text-center text-xs text-muted-foreground"
                        >
                          এই সময়সীমায় কোনো লেনদেন নেই।
                        </TableCell>
                      </TableRow>
                    ) : (
                      report.ledgerRows.map((row, index) => (
                        <TableRow key={`${row.date}-${row.source}-${index}`}>
                          <TableCell className="whitespace-nowrap text-xs">
                            {formatDate(row.date)}
                          </TableCell>
                          <TableCell className="whitespace-nowrap text-xs font-medium">
                            {row.source}
                          </TableCell>
                          <TableCell className="min-w-52 text-xs">
                            {row.detail}
                          </TableCell>
                          <TableCell className="whitespace-nowrap text-right text-xs">
                            {row.income ? formatTaka(row.income) : "—"}
                          </TableCell>
                          <TableCell className="whitespace-nowrap text-right text-xs">
                            {row.expense ? formatTaka(row.expense) : "—"}
                          </TableCell>
                          <TableCell
                            className={`whitespace-nowrap text-right text-xs font-semibold ${
                              row.income - row.expense < 0
                                ? "text-rose-700"
                                : "text-emerald-800"
                            }`}
                          >
                            {formatTaka(row.income - row.expense)}
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </>
  );
}
