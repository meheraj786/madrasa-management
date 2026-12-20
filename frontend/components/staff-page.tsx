"use client";

import { useMemo, useState, type FormEvent } from "react";
import { Plus, Search, UsersRound } from "lucide-react";
import {
  AcademicMetric,
  AcademicNotice,
  AcademicRecordActions,
  bnNumber,
  formatDate,
} from "@/components/academic-ui";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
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
import { staffHooks, useAllStaff } from "@/hooks/api-hooks";
import { getApiErrorMessage } from "@/server/api-client";
import {
  staffCreateSchema,
  type StaffCreate,
} from "@/validators/academic";

type StaffRecord = StaffCreate & {
  id: string;
  createdAt?: string;
  updatedAt?: string;
};
const emptyStaff: StaffRecord[] = [];
const money = new Intl.NumberFormat("bn-BD", {
  style: "currency",
  currency: "BDT",
  maximumFractionDigits: 0,
});

export function StaffPage() {
  const staffQuery = useAllStaff();
  const createStaff = staffHooks.useCreate();
  const updateStaff = staffHooks.useUpdate();
  const deleteStaff = staffHooks.useDelete();
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<StaffRecord | null>(null);
  const [formError, setFormError] = useState("");
  const rows = (staffQuery.data?.data ?? emptyStaff) as StaffRecord[];
  const filtered = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return rows.filter((item) =>
      `${item.name} ${item.phone} ${item.designation}`
        .toLocaleLowerCase()
        .includes(query),
    );
  }, [rows, search]);
  const activeCount = rows.filter((item) => item.isActive !== false).length;
  const monthlyPayroll = rows
    .filter((item) => item.isActive !== false)
    .reduce((sum, item) => sum + Number(item.salary), 0);
  const mutationError =
    createStaff.error ?? updateStaff.error ?? deleteStaff.error;

  const openForm = (record?: StaffRecord) => {
    setEditing(record ?? null);
    setFormError("");
    setOpen(true);
  };
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const parsed = staffCreateSchema.safeParse({
      name: data.get("name"),
      phone: data.get("phone"),
      designation: data.get("designation"),
      salary: data.get("salary"),
      joiningDate: data.get("joiningDate"),
      isActive: data.get("isActive") === "on",
    });
    if (!parsed.success) {
      setFormError(
        parsed.error.issues[0]?.message ?? "কর্মচারীর তথ্য যাচাই করুন।",
      );
      return;
    }
    const onSuccess = () => setOpen(false);
    if (editing) {
      updateStaff.mutate(
        { id: editing.id, data: parsed.data },
        { onSuccess },
      );
    } else {
      createStaff.mutate(parsed.data, { onSuccess });
    }
  };

  return (
    <>
      <section className="mb-3 grid grid-cols-2 gap-2 xl:grid-cols-3">
        <AcademicMetric
          title="মোট কর্মচারী"
          value={bnNumber.format(rows.length)}
          detail="নিবন্ধিত স্টাফ"
          icon={UsersRound}
        />
        <AcademicMetric
          title="সক্রিয় কর্মচারী"
          value={bnNumber.format(activeCount)}
          detail="বর্তমানে কর্মরত"
          icon={UsersRound}
          tone="blue"
        />
        <AcademicMetric
          title="মাসিক বেতন"
          value={money.format(monthlyPayroll)}
          detail="সক্রিয় কর্মচারীদের সম্মিলিত বেতন"
          icon={UsersRound}
          tone="amber"
        />
      </section>

      <Card className="rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
        <CardHeader className="flex-row flex-wrap items-center justify-between gap-2 px-4 py-3">
          <div>
            <CardTitle className="text-sm">কর্মচারী তালিকা</CardTitle>
            <p className="mt-1 text-[10px] text-muted-foreground">
              কর্মচারীর তথ্য যোগ, সম্পাদনা ও পরিচালনা করুন।
            </p>
          </div>
          <Button permissionAction="create" size="sm" className="h-8 text-xs" onClick={() => openForm()}>
            <Plus /> নতুন কর্মচারী
          </Button>
        </CardHeader>
        <CardContent className="space-y-3 px-3 pb-3 sm:px-4">
          <label className="relative block max-w-lg">
            <span className="sr-only">কর্মচারী খুঁজুন</span>
            <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="নাম, ফোন বা পদবি দিয়ে খুঁজুন"
              className="h-9 bg-white pl-9 text-xs"
            />
          </label>

          {(staffQuery.isError || mutationError) && (
            <AcademicNotice error>
              {getApiErrorMessage(staffQuery.error ?? mutationError)}
            </AcademicNotice>
          )}

          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>নাম</TableHead>
                  <TableHead>যোগাযোগ</TableHead>
                  <TableHead>পদবি</TableHead>
                  <TableHead>যোগদানের তারিখ</TableHead>
                  <TableHead>মাসিক বেতন</TableHead>
                  <TableHead>অবস্থা</TableHead>
                  <TableHead className="text-right">কার্যক্রম</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {staffQuery.isPending ? (
                  <TableRow>
                    <TableCell colSpan={7} className="h-24 text-center text-xs text-muted-foreground">
                      কর্মচারীর তালিকা লোড হচ্ছে…
                    </TableCell>
                  </TableRow>
                ) : filtered.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="h-24 text-center text-xs text-muted-foreground">
                      কোনো কর্মচারী পাওয়া যায়নি।
                    </TableCell>
                  </TableRow>
                ) : (
                  filtered.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="text-xs font-semibold">{item.name}</TableCell>
                      <TableCell className="text-xs">{item.phone}</TableCell>
                      <TableCell className="text-xs">{item.designation}</TableCell>
                      <TableCell className="whitespace-nowrap text-xs">
                        {formatDate(item.joiningDate)}
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-xs">
                        {money.format(Number(item.salary))}
                      </TableCell>
                      <TableCell>
                        <span className={`rounded-full px-2 py-1 text-[10px] ${
                          item.isActive !== false
                            ? "bg-emerald-100 text-emerald-900"
                            : "bg-amber-100 text-amber-900"
                        }`}>
                          {item.isActive !== false ? "সক্রিয়" : "নিষ্ক্রিয়"}
                        </span>
                      </TableCell>
                      <TableCell>
                        <AcademicRecordActions
                          label="কর্মচারী"
                          onEdit={() => openForm(item)}
                          onDelete={() => deleteStaff.mutate(item.id)}
                          deleting={deleteStaff.isPending}
                        />
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent className="overflow-y-auto sm:max-w-lg">
          <SheetHeader>
            <SheetTitle>
              {editing ? "কর্মচারীর তথ্য সম্পাদনা" : "নতুন কর্মচারী যোগ"}
            </SheetTitle>
            <SheetDescription>
              কর্মচারীর যোগাযোগ, দায়িত্ব ও মাসিক বেতনের তথ্য লিখুন।
            </SheetDescription>
          </SheetHeader>
          <form
            key={editing?.id ?? "new-staff"}
            onSubmit={submit}
            className="space-y-3 px-4 pb-5"
          >
            <label className="block space-y-1 text-xs">
              নাম
              <Input name="name" required defaultValue={editing?.name} className="bg-white" />
            </label>
            <label className="block space-y-1 text-xs">
              মোবাইল নম্বর
              <Input name="phone" type="tel" required defaultValue={editing?.phone} className="bg-white" />
            </label>
            <label className="block space-y-1 text-xs">
              পদবি / দায়িত্ব
              <Input name="designation" required defaultValue={editing?.designation} className="bg-white" />
            </label>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block space-y-1 text-xs">
                মাসিক বেতন
                <Input name="salary" type="number" min="0" step="0.01" required defaultValue={editing?.salary} className="bg-white" />
              </label>
              <label className="block space-y-1 text-xs">
                যোগদানের তারিখ
                <Input name="joiningDate" type="date" required defaultValue={editing?.joiningDate.slice(0, 10)} className="bg-white" />
              </label>
            </div>
            <label className="flex items-center gap-2 text-xs">
              <input
                name="isActive"
                type="checkbox"
                defaultChecked={editing?.isActive !== false}
                className="size-4 accent-emerald-700"
              />
              কর্মচারী সক্রিয় আছেন
            </label>
            {formError && <AcademicNotice error>{formError}</AcademicNotice>}
            {(createStaff.error ?? updateStaff.error) && (
              <AcademicNotice error>
                {getApiErrorMessage(createStaff.error ?? updateStaff.error)}
              </AcademicNotice>
            )}
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                বাতিল
              </Button>
              <Button permissionAction={editing ? "update" : "create"} type="submit" disabled={createStaff.isPending || updateStaff.isPending}>
                {editing ? "হালনাগাদ" : "সংরক্ষণ"}
              </Button>
            </div>
          </form>
        </SheetContent>
      </Sheet>
    </>
  );
}
