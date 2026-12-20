"use client";

import { useMemo, useState } from "react";
import {
  CheckCircle2,
  Download,
  Printer,
  Save,
  Utensils,
  UsersRound,
} from "lucide-react";
import {
  useAllClasses,
  useDailyMealAttendance,
  useSaveDailyMealAttendance,
} from "@/hooks/api-hooks";
import { getApiErrorMessage } from "@/server/api-client";
import {
  AcademicYearFilter,
  useAcademicYearFilter,
} from "@/components/academic-year-filter";
import {
  exportCsv,
  printReport,
} from "@/lib/report-export";
import {
  dailyMealAttendanceSaveSchema,
  type DailyMealAttendanceRow,
} from "@/validators/meal";
import { formatClassLabel, localDate } from "@/components/academic-ui";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const numberFormat = new Intl.NumberFormat("bn-BD");
const mealColumns = [
  { key: "breakfast", label: "সকাল" },
  { key: "lunch", label: "দুপুর" },
  { key: "dinner", label: "রাত" },
] as const;
type MealKey = (typeof mealColumns)[number]["key"];
type MealSelection = Record<MealKey, boolean> & { absent: boolean };
type ClassRecord = {
  id: string;
  name: string;
  section?: string | null;
  shift: "morning" | "day" | "evening" | "night";
  academicYear: string;
};

const emptyRows: DailyMealAttendanceRow[] = [];
const emptyClasses: ClassRecord[] = [];
const formatDate = (date: string) =>
  new Intl.DateTimeFormat("bn-BD", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(`${date}T00:00:00`));

const selectionFor = (
  row: DailyMealAttendanceRow,
  edits: Record<string, MealSelection>,
): MealSelection =>
  edits[row.studentId] ?? {
    breakfast: row.breakfast === "eaten",
    lunch: row.lunch === "eaten",
    dinner: row.dinner === "eaten",
    absent:
      row.breakfast === "absent" &&
      row.lunch === "absent" &&
      row.dinner === "absent",
  };

export function MealsPage() {
  const [date, setDate] = useState(() => localDate());
  const [classId, setClassId] = useState("all");
  const academicYear = useAcademicYearFilter();
  const [edits, setEdits] = useState<Record<string, MealSelection>>({});
  const [saveMessage, setSaveMessage] = useState("");
  const [saveError, setSaveError] = useState("");
  const classesQuery = useAllClasses();
  const classRows = ((classesQuery.data?.data ?? emptyClasses) as ClassRecord[]).filter(
    (item) =>
      academicYear.year === "all" ||
      item.academicYear === academicYear.year,
  );
  const classMap = useMemo(
    () => new Map(classRows.map((record) => [record.id, record])),
    [classRows],
  );
  const attendanceQuery = useDailyMealAttendance(
    date,
    classId === "all" ? null : classId,
  );
  const saveAttendance = useSaveDailyMealAttendance();
  const rows = attendanceQuery.data ?? emptyRows;
  const visibleRows = useMemo(
    () =>
      rows
        .filter((row) => classRows.some((item) => item.id === row.classId))
        .slice()
        .sort((a, b) => {
        const classOrder = (
          classMap.get(a.classId ?? "")?.name ?? ""
        ).localeCompare(classMap.get(b.classId ?? "")?.name ?? "", "bn");
        return classOrder || a.rollNumber.localeCompare(b.rollNumber, "bn");
      }),
    [classMap, classRows, rows],
  );
  const updateMeal = (
    row: DailyMealAttendanceRow,
    key: MealKey,
    checked: boolean,
  ) => {
    const current = selectionFor(row, edits);
    setEdits((previous) => ({
      ...previous,
      [row.studentId]: { ...current, [key]: checked, absent: false },
    }));
    setSaveMessage("");
    setSaveError("");
  };
  const updateAbsent = (
    row: DailyMealAttendanceRow,
    checked: boolean,
  ) => {
    const current = selectionFor(row, edits);
    setEdits((previous) => ({
      ...previous,
      [row.studentId]: {
        ...current,
        breakfast: checked ? false : current.breakfast,
        lunch: checked ? false : current.lunch,
        dinner: checked ? false : current.dinner,
        absent: checked,
      },
    }));
    setSaveMessage("");
    setSaveError("");
  };

  const summary = useMemo(() => {
    const counts = { breakfast: 0, lunch: 0, dinner: 0, absent: 0 };
    for (const row of visibleRows) {
      const selection = selectionFor(row, edits);
      if (selection.breakfast) counts.breakfast += 1;
      if (selection.lunch) counts.lunch += 1;
      if (selection.dinner) counts.dinner += 1;
      if (selection.absent) counts.absent += 1;
    }
    return counts;
  }, [edits, visibleRows]);

  const classLabel = (id: string | null) => {
    const record = id ? classMap.get(id) : undefined;
    return record ? formatClassLabel(record) : "শ্রেণি নির্ধারিত নয়";
  };
  const reportRows = visibleRows.map((row) => {
    const selection = selectionFor(row, edits);
    return [
      classLabel(row.classId),
      row.rollNumber,
      row.studentCode,
      row.nameBn || row.name,
      ...mealColumns.map(({ key }) =>
        selection.absent
          ? "অনুপস্থিত"
          : selection[key]
            ? "খেয়েছে"
            : "খায়নি",
      ),
      selection.absent ? "হ্যাঁ" : "না",
    ];
  });
  const reportHeaders = [
    "শ্রেণি",
    "রোল",
    "শিক্ষার্থী আইডি",
    "শিক্ষার্থীর নাম",
    "সকাল",
    "দুপুর",
    "রাত",
    "অনুপস্থিত",
  ];

  const save = async () => {
    const parsed = dailyMealAttendanceSaveSchema.safeParse({
      date,
      classId: classId === "all" ? null : classId,
      students: visibleRows.map((row) => ({
        studentId: row.studentId,
        ...selectionFor(row, edits),
      })),
    });
    if (!parsed.success) {
      setSaveError(parsed.error.issues[0]?.message ?? "তথ্য যাচাই করুন।");
      return;
    }

    setSaveMessage("");
    setSaveError("");
    try {
      const result = await saveAttendance.mutateAsync(parsed.data);
      setEdits({});
      setSaveMessage(
        `${numberFormat.format(result.students)} জন আবাসিক শিক্ষার্থীর খাবার হাজিরা সংরক্ষণ হয়েছে।`,
      );
    } catch (error) {
      setSaveError(getApiErrorMessage(error));
    }
  };

  const title = `দৈনিক খাবার হাজিরা · ${classId === "all" ? "সকল শ্রেণি" : classLabel(classId)} · ${date}`;
  const dataError = attendanceQuery.error ?? classesQuery.error;

  return (
    <>
      <section className="mb-3 grid grid-cols-2 gap-2 xl:grid-cols-5">
        <Metric title="আবাসিক শিক্ষার্থী" value={visibleRows.length} icon={UsersRound} />
        <Metric title="সকালে খেয়েছে" value={summary.breakfast} icon={CheckCircle2} />
        <Metric title="দুপুরে খেয়েছে" value={summary.lunch} icon={Utensils} />
        <Metric title="রাতে খেয়েছে" value={summary.dinner} icon={Utensils} />
        <Metric title="অনুপস্থিত" value={summary.absent} icon={UsersRound} />
      </section>

      <Card className="mb-3 rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
        <CardContent className="flex flex-wrap items-end justify-between gap-3 p-3 sm:p-4">
          <div className="grid w-full gap-2 sm:w-auto sm:grid-cols-3">
            <label className="space-y-1 text-[10px] text-muted-foreground">
              তারিখ
              <Input
                type="date"
                value={date}
                onChange={(event) => {
                  if (!event.target.value) return;
                  setDate(event.target.value);
                  setEdits({});
                  setSaveMessage("");
                  setSaveError("");
                }}
                className="h-9 bg-white text-xs"
              />
            </label>
            <label className="space-y-1 text-[10px] text-muted-foreground">
              শিক্ষাবর্ষ
              <AcademicYearFilter
                value={academicYear.year}
                years={academicYear.years}
                onChange={(value) => {
                  academicYear.setYear(value);
                  setClassId("all");
                  setEdits({});
                  setSaveMessage("");
                  setSaveError("");
                }}
                className="h-9 w-full bg-white text-xs text-foreground"
              />
            </label>
            <label className="space-y-1 text-[10px] text-muted-foreground">
              শ্রেণি
              <Select
                value={classId}
                disabled={classesQuery.isPending}
                itemToStringLabel={(value) => {
                  if (value === "all") return "সকল শ্রেণি";
                  return classLabel(value);
                }}
                onValueChange={(value) => {
                  setClassId(value ?? "all");
                  setEdits({});
                  setSaveMessage("");
                  setSaveError("");
                }}
              >
                <SelectTrigger className="h-9 w-full rounded-md bg-white text-xs">
                  <SelectValue>
                    {classId === "all"
                      ? "সকল শ্রেণি"
                      : classLabel(classId)}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">সকল শ্রেণি</SelectItem>
                  {classRows.map((item) => (
                    <SelectItem key={item.id} value={item.id}>
                      {classLabel(item.id)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </label>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              size="sm"
              className="h-9 rounded-md text-[10px]"
              disabled={!visibleRows.length || attendanceQuery.isPending}
              onClick={() =>
                exportCsv(
                  `meal-attendance-${date}.csv`,
                  reportHeaders,
                  reportRows,
                )
              }
            >
              <Download /> CSV Export
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="h-9 rounded-md text-[10px]"
              disabled={!visibleRows.length || attendanceQuery.isPending}
              onClick={() =>
                printReport(title, reportHeaders, reportRows, {
                  description: formatDate(date),
                })
              }
            >
              <Printer /> প্রিন্ট
            </Button>
            <Button
              size="sm"
              className="h-9 rounded-md text-[10px]"
              disabled={
                !visibleRows.length ||
                attendanceQuery.isPending ||
                saveAttendance.isPending
              }
              onClick={save}
            >
              {saveAttendance.isPending ? (
                <Utensils className="animate-pulse" />
              ) : (
                <Save />
              )}
              {saveAttendance.isPending ? "সংরক্ষণ হচ্ছে…" : "হাজিরা সংরক্ষণ"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {dataError && (
        <p
          role="alert"
          className="mb-3 rounded-md bg-destructive/10 px-3 py-2 text-xs text-destructive"
        >
          {getApiErrorMessage(dataError)}
        </p>
      )}
      {saveError && (
        <p
          role="alert"
          className="mb-3 rounded-md bg-destructive/10 px-3 py-2 text-xs text-destructive"
        >
          হাজিরা সংরক্ষণ করা যায়নি: {saveError}
        </p>
      )}
      {saveMessage && (
        <p
          role="status"
          className="mb-3 rounded-md bg-emerald-50 px-3 py-2 text-xs text-emerald-900"
        >
          {saveMessage}
        </p>
      )}

      <Card className="rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
        <CardContent className="space-y-3 p-3 sm:p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold">দৈনিক আবাসিক খাবার হাজিরা</h2>
              <p className="text-[10px] text-muted-foreground">
                {formatDate(date)} ·{" "}
                {classId === "all" ? "সকল শ্রেণি" : classLabel(classId)}
              </p>
            </div>
            <p className="text-[10px] text-muted-foreground">
              টিক দিন = খেয়েছে · খালি = খায়নি
            </p>
          </div>
          <div className="overflow-x-auto rounded-md border border-emerald-900/5">
            <Table className="min-w-220 text-[10px]">
              <TableHeader>
                <TableRow className="border-0 bg-[#e2f7ec] hover:bg-[#e2f7ec]">
                  <TableHead>রোল</TableHead>
                  <TableHead>শিক্ষার্থীর নাম</TableHead>
                  {classId === "all" && <TableHead>শ্রেণি</TableHead>}
                  {mealColumns.map(({ key, label }) => (
                    <TableHead key={key} className="text-center">
                      {label}
                    </TableHead>
                  ))}
                  <TableHead className="text-center">অনুপস্থিত</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {attendanceQuery.isPending ? (
                  <TableRow>
                    <TableCell
                      colSpan={classId === "all" ? 7 : 6}
                      className="h-24 text-center text-muted-foreground"
                    >
                      খাবার হাজিরা লোড হচ্ছে…
                    </TableCell>
                  </TableRow>
                ) : visibleRows.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={classId === "all" ? 7 : 6}
                      className="h-24 text-center text-muted-foreground"
                    >
                      এই শ্রেণিতে সক্রিয় আবাসিক শিক্ষার্থী পাওয়া যায়নি
                    </TableCell>
                  </TableRow>
                ) : (
                  visibleRows.map((row) => {
                    const selection = selectionFor(row, edits);
                    return (
                      <TableRow key={row.studentId}>
                        <TableCell>{row.rollNumber}</TableCell>
                        <TableCell>
                          <span className="block font-semibold">
                            {row.nameBn || row.name}
                          </span>
                          <span className="text-[9px] text-muted-foreground">
                            {row.studentCode}
                          </span>
                        </TableCell>
                        {classId === "all" && (
                          <TableCell>{classLabel(row.classId)}</TableCell>
                        )}
                        {mealColumns.map(({ key, label }) => (
                          <TableCell key={key} className="text-center">
                            <label className="inline-flex cursor-pointer items-center justify-center gap-1">
                              <Checkbox
                                aria-label={`${row.nameBn} · ${label} খাবার`}
                                checked={!selection.absent && selection[key]}
                                disabled={selection.absent || saveAttendance.isPending}
                                onCheckedChange={(checked) =>
                                  updateMeal(row, key, checked === true)
                                }
                              />
                              <span className="sr-only">{label}</span>
                            </label>
                          </TableCell>
                        ))}
                        <TableCell className="text-center">
                          <label className="inline-flex cursor-pointer items-center justify-center gap-1">
                            <Checkbox
                              aria-label={`${row.nameBn} · অনুপস্থিত`}
                              checked={selection.absent}
                              disabled={saveAttendance.isPending}
                              onCheckedChange={(checked) =>
                                updateAbsent(row, checked === true)
                              }
                            />
                            <span className="sr-only">অনুপস্থিত</span>
                          </label>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </>
  );
}

function Metric({
  title,
  value,
  icon: Icon,
}: {
  title: string;
  value: number;
  icon: typeof Utensils;
}) {
  return (
    <Card className="rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
      <CardContent className="flex items-center justify-between gap-2 p-3.5">
        <div>
          <p className="text-[10px] text-muted-foreground">{title}</p>
          <p className="mt-1 text-xl font-bold text-emerald-950">
            {numberFormat.format(value)}
          </p>
        </div>
        <span className="grid size-8 place-items-center rounded-md bg-emerald-100 text-primary">
          <Icon className="size-4" />
        </span>
      </CardContent>
    </Card>
  );
}
