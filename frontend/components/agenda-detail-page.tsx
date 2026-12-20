"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import {
  ArrowLeft,
  CalendarClock,
  CalendarDays,
  MessageSquareText,
} from "lucide-react";
import {
  useAgendaDetail,
  useCreateAgendaComment,
  useDeleteAgendaComment,
  useUpdateAgendaComment,
} from "@/hooks/api-hooks";
import { getApiErrorMessage } from "@/server/api-client";
import { agendaCommentCreateSchema } from "@/validators/agenda";
import {
  AcademicNotice,
  AcademicRecordActions,
  formatDate,
} from "@/components/academic-ui";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";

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
const dateTimeFormat = new Intl.DateTimeFormat("bn-BD", {
  day: "numeric",
  month: "long",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
});
const formatDateTime = (value: string) => dateTimeFormat.format(new Date(value));

export function AgendaDetailPage({ id }: { id: string }) {
  const agendaQuery = useAgendaDetail(id);
  const createComment = useCreateAgendaComment(id);
  const updateComment = useUpdateAgendaComment(id);
  const deleteComment = useDeleteAgendaComment(id);
  const [draft, setDraft] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState("");
  const [formError, setFormError] = useState("");
  const agenda = agendaQuery.data;
  const mutationError =
    createComment.error ?? updateComment.error ?? deleteComment.error;

  const submitComment = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = agendaCommentCreateSchema.safeParse({ comment: draft });
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? "মন্তব্য লিখুন।");
      return;
    }
    setFormError("");
    createComment.mutate(parsed.data, {
      onSuccess: () => setDraft(""),
    });
  };
  const submitEdit = (event: FormEvent<HTMLFormElement>, commentId: string) => {
    event.preventDefault();
    const parsed = agendaCommentCreateSchema.safeParse({ comment: editDraft });
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? "মন্তব্য লিখুন।");
      return;
    }
    setFormError("");
    updateComment.mutate(
      { commentId, input: parsed.data },
      { onSuccess: () => setEditingId(null) },
    );
  };

  if (agendaQuery.isPending) {
    return <AcademicNotice>Agenda তথ্য লোড হচ্ছে…</AcademicNotice>;
  }
  if (agendaQuery.isError || !agenda) {
    return (
      <div className="space-y-3">
        <AcademicNotice error>
          {agendaQuery.isError
            ? getApiErrorMessage(agendaQuery.error)
            : "Agenda পাওয়া যায়নি।"}
        </AcademicNotice>
        <Button variant="outline" render={<Link href="/agendas" />}>
          <ArrowLeft /> Agenda তালিকায় ফিরুন
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <Button
        variant="ghost"
        size="sm"
        className="h-8 text-xs"
        render={<Link href="/agendas" />}
      >
        <ArrowLeft /> Agenda তালিকা
      </Button>

      <Card className="rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
        <CardHeader className="flex-row flex-wrap items-start justify-between gap-3 border-b border-emerald-900/5 px-4 py-3">
          <div className="space-y-2">
            <CardTitle className="text-base">{agenda.topic}</CardTitle>
            <div className="flex flex-wrap gap-2">
              <Badge className="border-0 bg-sky-100 text-sky-900">
                {statusLabels[agenda.status]}
              </Badge>
              <Badge
                className={`border-0 ${
                  agenda.priority === "urgent" || agenda.priority === "high"
                    ? "bg-rose-100 text-rose-800"
                    : "bg-emerald-100 text-emerald-900"
                }`}
              >
                অগ্রাধিকার: {priorityLabels[agenda.priority]}
              </Badge>
            </div>
          </div>
          <div className="flex flex-wrap gap-3 text-[10px] text-muted-foreground">
            <span className="flex items-center gap-1">
              <CalendarClock className="size-3.5" />
              Due date: {agenda.dueDate ? formatDate(agenda.dueDate) : "—"}
            </span>
            <span className="flex items-center gap-1">
              <CalendarDays className="size-3.5" />
              তৈরি: {formatDateTime(agenda.createdAt)}
            </span>
          </div>
        </CardHeader>
        <CardContent className="grid gap-4 p-4 md:grid-cols-2">
          <div className="space-y-1 md:col-span-2">
            <h2 className="text-xs font-semibold">বিবরণ</h2>
            <p className="whitespace-pre-wrap text-xs leading-6 text-muted-foreground">
              {agenda.description}
            </p>
          </div>
          <div className="rounded-md bg-emerald-50 p-3">
            <h2 className="text-[10px] font-semibold text-emerald-900">সিদ্ধান্ত</h2>
            <p className="mt-1 whitespace-pre-wrap text-xs">
              {agenda.decision || "এখনো সিদ্ধান্ত নথিভুক্ত হয়নি।"}
            </p>
          </div>
          <div className="rounded-md bg-emerald-50 p-3">
            <h2 className="text-[10px] font-semibold text-emerald-900">সিদ্ধান্তের তারিখ</h2>
            <p className="mt-1 text-xs">
              {agenda.decisionDate ? formatDate(agenda.decisionDate) : "—"}
            </p>
          </div>
        </CardContent>
      </Card>

      <Card className="rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
        <CardHeader className="px-4 pb-0 pt-3">
          <CardTitle className="flex items-center gap-2 text-sm">
            <MessageSquareText className="size-4 text-primary" />
            মন্তব্য ({agenda.comments.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 p-4">
          <form onSubmit={submitComment} className="space-y-2">
            <Textarea
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="এই Agenda সম্পর্কে মন্তব্য লিখুন"
              maxLength={10000}
              className="min-h-20 bg-white text-xs"
            />
            {formError && <AcademicNotice error>{formError}</AcademicNotice>}
            <div className="flex justify-end">
              <Button permissionAction="create" type="submit" size="sm" disabled={createComment.isPending}>
                {createComment.isPending ? "যোগ হচ্ছে…" : "মন্তব্য যোগ করুন"}
              </Button>
            </div>
          </form>

          {mutationError && (
            <AcademicNotice error>{getApiErrorMessage(mutationError)}</AcademicNotice>
          )}
          {agenda.comments.length === 0 ? (
            <p className="rounded-md bg-muted/40 p-4 text-center text-xs text-muted-foreground">
              এখনো কোনো মন্তব্য নেই।
            </p>
          ) : (
            <div className="space-y-3">
              {agenda.comments.map((comment) => (
                <article
                  key={comment.id}
                  className="rounded-md border border-emerald-900/10 bg-white p-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-semibold">{comment.admin.name}</p>
                      <p className="mt-0.5 text-[10px] text-muted-foreground">
                        {formatDateTime(comment.createdAt)}
                        {comment.updatedAt !== comment.createdAt && " · সম্পাদিত"}
                      </p>
                    </div>
                    {editingId !== comment.id && (
                      <AcademicRecordActions
                        label="মন্তব্য"
                        onEdit={() => {
                          setFormError("");
                          setEditingId(comment.id);
                          setEditDraft(comment.comment);
                        }}
                        onDelete={() => deleteComment.mutate(comment.id)}
                        deleting={deleteComment.isPending}
                      />
                    )}
                  </div>
                  {editingId === comment.id ? (
                    <form
                      onSubmit={(event) => submitEdit(event, comment.id)}
                      className="mt-3 space-y-2"
                    >
                      <Textarea
                        value={editDraft}
                        onChange={(event) => setEditDraft(event.target.value)}
                        maxLength={10000}
                        className="min-h-20 bg-white text-xs"
                      />
                      <div className="flex justify-end gap-2">
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => setEditingId(null)}
                        >
                          বাতিল
                        </Button>
                        <Button
                          permissionAction="update"
                          type="submit"
                          size="sm"
                          disabled={updateComment.isPending}
                        >
                          সংরক্ষণ
                        </Button>
                      </div>
                    </form>
                  ) : (
                    <p className="mt-3 whitespace-pre-wrap text-xs leading-5">
                      {comment.comment}
                    </p>
                  )}
                </article>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
