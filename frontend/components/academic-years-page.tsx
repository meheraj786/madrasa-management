"use client";

import { useState, type FormEvent } from "react";
import { CalendarDays, Plus, Settings } from "lucide-react";
import {
  academicYearHooks,
  useAcademicYearSettings,
  useAllAcademicYears,
  useUpdateAcademicYearSettings,
} from "@/hooks/api-hooks";
import { getApiErrorMessage } from "@/server/api-client";
import { academicYearCreateSchema } from "@/validators/academic-year";
import { AcademicRecordActions } from "@/components/academic-ui";
import { AcademicNotice } from "@/components/academic-ui";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export function AcademicYearsPage() {
  const yearsQuery = useAllAcademicYears();
  const settingsQuery = useAcademicYearSettings();
  const createYear = academicYearHooks.useCreate();
  const updateYear = academicYearHooks.useUpdate();
  const deleteYear = academicYearHooks.useDelete();
  const updateSettings = useUpdateAcademicYearSettings();
  const [name, setName] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formError, setFormError] = useState("");

  const rows = yearsQuery.data?.data ?? [];

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setStartDate("");
    setEndDate("");
    setFormError("");
  };

  const submitYear = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = academicYearCreateSchema.safeParse({
      name,
      startDate: startDate || null,
      endDate: endDate || null,
      isActive: false,
    });
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? "শিক্ষাবর্ষ যাচাই করুন");
      return;
    }
    const onSuccess = () => resetForm();
    if (editingId) {
      updateYear.mutate(
        { id: editingId, data: parsed.data },
        { onSuccess },
      );
    } else {
      createYear.mutate(parsed.data, { onSuccess });
    }
  };

  const editYear = (year: (typeof rows)[number]) => {
    setEditingId(year.id);
    setName(year.name);
    setStartDate(year.startDate ?? "");
    setEndDate(year.endDate ?? "");
  };

  const setCurrentYear = (yearId: string) => {
    updateSettings.mutate(yearId);
  };

  const error =
    yearsQuery.error ??
    settingsQuery.error ??
    createYear.error ??
    updateYear.error ??
    deleteYear.error ??
    updateSettings.error;

  return (
    <div className="space-y-3">
      <Card className="rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
        <CardHeader className="px-4 py-3">
          <CardTitle className="flex items-center gap-2 text-sm">
            <CalendarDays className="size-4 text-primary" />
            {editingId ? "শিক্ষাবর্ষ সম্পাদনা" : "নতুন শিক্ষাবর্ষ"}
          </CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-4">
          <form onSubmit={submitYear} className="grid gap-3 sm:grid-cols-4">
            <label className="space-y-1 text-xs">
              শিক্ষাবর্ষের নাম
              <Input
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="যেমন: ২০২৬-২০২৭"
                required
                className="h-9 bg-white"
              />
            </label>
            <label className="space-y-1 text-xs">
              শুরুর তারিখ (ঐচ্ছিক)
              <Input
                type="date"
                value={startDate}
                onChange={(event) => setStartDate(event.target.value)}
                className="h-9 bg-white"
              />
            </label>
            <label className="space-y-1 text-xs">
              শেষ তারিখ (ঐচ্ছিক)
              <Input
                type="date"
                value={endDate}
                onChange={(event) => setEndDate(event.target.value)}
                className="h-9 bg-white"
              />
            </label>
            <div className="flex items-end gap-2">
              {editingId && (
                <Button type="button" variant="outline" onClick={resetForm}>
                  বাতিল
                </Button>
              )}
              <Button
                permissionAction={editingId ? "update" : "create"}
                type="submit"
                disabled={createYear.isPending || updateYear.isPending}
              >
                <Plus /> {editingId ? "হালনাগাদ" : "সংরক্ষণ"}
              </Button>
            </div>
          </form>
          {formError && <AcademicNotice error>{formError}</AcademicNotice>}
        </CardContent>
      </Card>

      {error && (
        <AcademicNotice error>{getApiErrorMessage(error)}</AcademicNotice>
      )}

      <Card className="rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
        <CardHeader className="px-4 py-3">
          <CardTitle className="flex items-center gap-2 text-sm">
            <Settings className="size-4 text-primary" />
            সকল শিক্ষাবর্ষ
          </CardTitle>
        </CardHeader>
        <CardContent className="px-3 pb-3 sm:px-4">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>শিক্ষাবর্ষ</TableHead>
                <TableHead>সময়কাল</TableHead>
                <TableHead>বর্তমান</TableHead>
                <TableHead className="text-right">অ্যাকশন</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {yearsQuery.isPending ? (
                <TableRow>
                  <TableCell colSpan={4} className="h-20 text-center text-xs">
                    শিক্ষাবর্ষ লোড হচ্ছে…
                  </TableCell>
                </TableRow>
              ) : rows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="h-20 text-center text-xs">
                    কোনো শিক্ষাবর্ষ সংরক্ষিত নেই।
                  </TableCell>
                </TableRow>
              ) : (
                rows.map((year) => {
                  const current =
                    settingsQuery.data?.currentAcademicYearId === year.id;
                  return (
                    <TableRow key={year.id}>
                      <TableCell className="text-xs font-bold">{year.name}</TableCell>
                      <TableCell className="text-xs">
                        {year.startDate ?? "—"} – {year.endDate ?? "—"}
                      </TableCell>
                      <TableCell>
                        <Button
                          permissionAction="update"
                          size="sm"
                          variant={current ? "default" : "outline"}
                          disabled={current || updateSettings.isPending}
                          onClick={() => setCurrentYear(year.id)}
                        >
                          {current ? "বর্তমান" : "নির্ধারণ করুন"}
                        </Button>
                      </TableCell>
                      <TableCell className="text-right">
                        <AcademicRecordActions
                          label="শিক্ষাবর্ষ"
                          onEdit={() => editYear(year)}
                          onDelete={() => deleteYear.mutate(year.id)}
                          deleting={deleteYear.isPending}
                        />
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
