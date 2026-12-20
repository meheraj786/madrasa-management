"use client";

import Link from "next/link";
import { useMemo, useState, type FormEvent } from "react";
import {
  CalendarClock,
  ClipboardCheck,
  MessageSquareText,
  Plus,
  Search,
} from "lucide-react";
import { agendaHooks, useAllAgendas } from "@/hooks/api-hooks";
import { getApiErrorMessage } from "@/server/api-client";
import { agendaCreateSchema, type AgendaRecord } from "@/validators/agenda";
import { AcademicMetric, AcademicNotice, AcademicPagination, AcademicRecordActions, bnNumber, formatDate } from "@/components/academic-ui";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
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

const priorityLabels = {
  low: "কম",
  medium: "মাঝারি",
  high: "উচ্চ",
  urgent: "জরুরি",
} as const;
const statusLabels = {
  pending: "অপেক্ষমাণ",
  in_progress: "চলমান",
  completed: "সম্পন্ন",
  cancelled: "বাতিল",
} as const;
const emptyAgendas: AgendaRecord[] = [];
const pageSize = 10;

export function AgendasPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<AgendaRecord | null>(null);
  const [formError, setFormError] = useState("");

  const agendasQuery = useAllAgendas();
  const createAgenda = agendaHooks.useCreate();
  const updateAgenda = agendaHooks.useUpdate();
  const deleteAgenda = agendaHooks.useDelete();
  const agendas = (agendasQuery.data?.data ?? emptyAgendas) as AgendaRecord[];

  const filtered = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return agendas
      .filter((agenda) => {
        const searchMatch =
          !query ||
          `${agenda.topic} ${agenda.decision ?? ""} ${agenda.description}`
            .toLocaleLowerCase()
            .includes(query);
        return searchMatch && (status === "all" || agenda.status === status);
      })
      .sort((a, b) => {
        if (a.dueDate && b.dueDate) return a.dueDate.localeCompare(b.dueDate);
        if (a.dueDate) return -1;
        if (b.dueDate) return 1;
        return b.createdAt.localeCompare(a.createdAt);
      });
  }, [agendas, search, status]);
  const pageCount = Math.ceil(filtered.length / pageSize);
  const pageRows = filtered.slice((page - 1) * pageSize, page * pageSize);
  const mutationError =
    createAgenda.error ?? updateAgenda.error ?? deleteAgenda.error;
  const openForm = (agenda?: AgendaRecord) => {
    setEditing(agenda ?? null);
    setFormError("");
    setOpen(true);
  };
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const parsed = agendaCreateSchema.safeParse({
      topic: formData.get("topic"),
      decision: String(formData.get("decision") ?? "").trim() || null,
      decisionDate: String(formData.get("decisionDate") ?? "") || null,
      dueDate: String(formData.get("dueDate") ?? "") || null,
      priority: formData.get("priority"),
      description: formData.get("description"),
      status: formData.get("status"),
    });
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? "এজেন্ডার তথ্য যাচাই করুন।");
      return;
    }

    const onSuccess = () => setOpen(false);
    if (editing) {
      updateAgenda.mutate(
        { id: editing.id, data: parsed.data },
        { onSuccess },
      );
    } else {
      createAgenda.mutate(parsed.data, { onSuccess });
    }
  };

  return (
    <>
      <section className="mb-3 grid grid-cols-2 gap-2 xl:grid-cols-4">
        <AcademicMetric
          title="মোট এজেন্ডা"
          value={bnNumber.format(agendas.length)}
          detail="নথিভুক্ত বিষয়"
          icon={CalendarClock}
        />
        <AcademicMetric
          title="অপেক্ষমাণ"
          value={bnNumber.format(agendas.filter((item) => item.status === "pending").length)}
          detail="সিদ্ধান্তের অপেক্ষায়"
          icon={ClipboardCheck}
          tone="amber"
        />
        <AcademicMetric
          title="চলমান"
          value={bnNumber.format(agendas.filter((item) => item.status === "in_progress").length)}
          detail="কাজ চলমান"
          icon={CalendarClock}
          tone="blue"
        />
        <AcademicMetric
          title="জরুরি"
          value={bnNumber.format(agendas.filter((item) => item.priority === "urgent").length)}
          detail="জরুরি অগ্রাধিকার"
          icon={MessageSquareText}
          tone="amber"
        />
      </section>

      <Card className="mb-3 rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
        <CardContent className="flex flex-wrap items-center gap-2 p-3 sm:p-4">
          <label className="relative">
            <span className="sr-only">এজেন্ডা খুঁজুন</span>
            <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="বিষয়, সিদ্ধান্ত বা বিবরণ খুঁজুন"
              className="h-9 bg-white pl-9 text-xs"
            />
          </label>
          <select
            aria-label="এজেন্ডার অবস্থা নির্বাচন"
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setPage(1);
            }}
            className="h-9 rounded-md border border-input bg-white px-2 text-xs"
          >
            <option value="all">সব অবস্থা</option>
            {Object.entries(statusLabels).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
          <Button permissionAction="create" className="h-9 text-xs" onClick={() => openForm()}>
            <Plus /> নতুন এজেন্ডা
          </Button>
        </CardContent>
      </Card>

      {agendasQuery.isError && (
        <div className="mb-3">
          <AcademicNotice error>{getApiErrorMessage(agendasQuery.error)}</AcademicNotice>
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
              <h2 className="text-sm font-bold">এজেন্ডা তালিকা</h2>
              <p className="text-[10px] text-muted-foreground">
                বিষয়, সিদ্ধান্ত, অগ্রাধিকার ও নির্ধারিত তারিখ
              </p>
            </div>
            <span className="text-[10px] text-muted-foreground">
              {bnNumber.format(filtered.length)}টি এজেন্ডা
            </span>
          </div>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>বিষয়</TableHead>
                  <TableHead>সিদ্ধান্ত</TableHead>
                  <TableHead>Due date</TableHead>
                  <TableHead>অগ্রাধিকার</TableHead>
                  <TableHead>অবস্থা</TableHead>
                  <TableHead className="text-right">কার্যক্রম</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {agendasQuery.isPending ? (
                  <TableRow>
                    <TableCell colSpan={6} className="h-24 text-center text-xs text-muted-foreground">
                      এজেন্ডা লোড হচ্ছে…
                    </TableCell>
                  </TableRow>
                ) : pageRows.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="h-24 text-center text-xs text-muted-foreground">
                      কোনো এজেন্ডা পাওয়া যায়নি।
                    </TableCell>
                  </TableRow>
                ) : (
                  pageRows.map((agenda) => (
                    <TableRow key={agenda.id}>
                      <TableCell className="min-w-52">
                        <Link
                          href={`/agendas/${agenda.id}`}
                          className="text-xs font-semibold text-primary hover:underline"
                        >
                          {agenda.topic}
                        </Link>
                        <span className="mt-1 block line-clamp-2 text-[10px] text-muted-foreground">
                          {agenda.description}
                        </span>
                      </TableCell>
                      <TableCell className="min-w-36 text-xs">
                        {agenda.decision || "—"}
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-xs">
                        {agenda.dueDate ? formatDate(agenda.dueDate) : "—"}
                      </TableCell>
                      <TableCell>
                        <span className={`rounded-full px-2 py-1 text-[10px] ${
                          agenda.priority === "urgent" || agenda.priority === "high"
                            ? "bg-rose-100 text-rose-800"
                            : "bg-emerald-100 text-emerald-900"
                        }`}>
                          {priorityLabels[agenda.priority]}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className="rounded-full bg-sky-100 px-2 py-1 text-[10px] text-sky-900">
                          {statusLabels[agenda.status]}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label="এজেন্ডা ও মন্তব্য দেখুন"
                            render={<Link href={`/agendas/${agenda.id}`} />}
                          >
                            <MessageSquareText />
                          </Button>
                          <AcademicRecordActions
                            label="এজেন্ডা"
                            onEdit={() => openForm(agenda)}
                            onDelete={() => deleteAgenda.mutate(agenda.id)}
                            deleting={deleteAgenda.isPending}
                          />
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
          <AcademicPagination
            page={page}
            pageCount={pageCount}
            onChange={setPage}
            disabled={agendasQuery.isPending}
          />
        </CardContent>
      </Card>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent className="overflow-y-auto sm:max-w-lg">
          <SheetHeader>
            <SheetTitle>{editing ? "এজেন্ডা সম্পাদনা" : "নতুন এজেন্ডা"}</SheetTitle>
            <SheetDescription>বিষয়, সিদ্ধান্ত, তারিখ ও অগ্রাধিকার নির্ধারণ করুন।</SheetDescription>
          </SheetHeader>
          <form
            key={editing?.id ?? "new"}
            onSubmit={submit}
            className="space-y-3 px-4 pb-5"
          >
            <label className="block space-y-1 text-xs">
              বিষয়
              <Input name="topic" required maxLength={200} defaultValue={editing?.topic} className="bg-white" />
            </label>
            <label className="block space-y-1 text-xs">
              সিদ্ধান্ত (ঐচ্ছিক)
              <Textarea name="decision" defaultValue={editing?.decision ?? ""} className="bg-white" />
            </label>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block space-y-1 text-xs">
                সিদ্ধান্তের তারিখ
                <Input name="decisionDate" type="date" defaultValue={editing?.decisionDate ?? ""} className="bg-white" />
              </label>
              <label className="block space-y-1 text-xs">
                Due date (ঐচ্ছিক)
                <Input name="dueDate" type="date" defaultValue={editing?.dueDate ?? ""} className="bg-white" />
              </label>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block space-y-1 text-xs">
                অগ্রাধিকার
                <select name="priority" defaultValue={editing?.priority ?? "medium"} className="h-9 w-full rounded-md border border-input bg-white px-2 text-xs">
                  {Object.entries(priorityLabels).map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
              </label>
              <label className="block space-y-1 text-xs">
                অবস্থা
                <select name="status" defaultValue={editing?.status ?? "pending"} className="h-9 w-full rounded-md border border-input bg-white px-2 text-xs">
                  {Object.entries(statusLabels).map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
              </label>
            </div>
            <label className="block space-y-1 text-xs">
              বিবরণ
              <Textarea name="description" required defaultValue={editing?.description} className="min-h-28 bg-white" />
            </label>
            {formError && <AcademicNotice error>{formError}</AcademicNotice>}
            {(createAgenda.error ?? updateAgenda.error) && (
              <AcademicNotice error>
                {getApiErrorMessage(createAgenda.error ?? updateAgenda.error)}
              </AcademicNotice>
            )}
            {(createAgenda.isPending || updateAgenda.isPending) && (
              <AcademicNotice>এজেন্ডা সংরক্ষণ হচ্ছে…</AcademicNotice>
            )}
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>বাতিল</Button>
              <Button permissionAction={editing ? "update" : "create"} type="submit" disabled={createAgenda.isPending || updateAgenda.isPending}>
                {editing ? "হালনাগাদ" : "সংরক্ষণ"}
              </Button>
            </div>
          </form>
        </SheetContent>
      </Sheet>
    </>
  );
}
