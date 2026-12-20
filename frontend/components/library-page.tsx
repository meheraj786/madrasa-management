"use client";

import { useMemo, useState, type FormEvent } from "react";
import { BookOpen, BookPlus, Search } from "lucide-react";
import { getApiErrorMessage } from "@/server/api-client";
import {
  libraryBookHooks,
  useAllLibraryBooks,
} from "@/hooks/api-hooks";
import {
  libraryBookCreateSchema,
  libraryCategories,
  type LibraryBookCreate,
} from "@/validators/library";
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  EmptyFinanceRows,
  FinanceMetric,
  FinanceNotice,
  FinancePagination,
  FinanceTableFrame,
  numberFormat,
  RecordActions,
} from "@/components/finance-ui";

type LibraryBook = LibraryBookCreate & { id: string };
const pageSize = 20;

const formatDate = (value: string) => {
  const date = new Date(`${value.slice(0, 10)}T12:00:00`);
  return Number.isNaN(date.getTime())
    ? "—"
    : new Intl.DateTimeFormat("bn-BD", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }).format(date);
};

export function LibraryPage() {
  const books = useAllLibraryBooks();
  const createBook = libraryBookHooks.useCreate();
  const updateBook = libraryBookHooks.useUpdate();
  const removeBook = libraryBookHooks.useDelete();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<LibraryBook | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [formError, setFormError] = useState("");

  const records = books.data?.data as LibraryBook[] | undefined;
  const rows = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return (records ?? [])
      .filter((book) => {
        const matchesSearch = !query ||
          [book.title, book.author ?? "", book.comments ?? ""]
            .join(" ")
            .toLocaleLowerCase()
            .includes(query);
        return matchesSearch && (category === "all" || book.category === category);
      })
      .sort((a, b) => b.purchaseDate.localeCompare(a.purchaseDate));
  }, [records, search, category]);
  const pageCount = Math.ceil(rows.length / pageSize);
  const visiblePage = Math.min(page, Math.max(pageCount, 1));
  const pageRows = rows.slice(
    (visiblePage - 1) * pageSize,
    visiblePage * pageSize,
  );
  const activeCopies = rows.reduce((total, book) => total + book.activeCopies, 0);
  const inactiveCopies = rows.reduce(
    (total, book) => total + book.inactiveCopies,
    0,
  );
  const mutationError =
    createBook.error ?? updateBook.error ?? removeBook.error;

  const openForm = (book?: LibraryBook) => {
    setEditing(book ?? null);
    setFormError("");
    setOpen(true);
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const input = {
      title: String(formData.get("title") ?? ""),
      author: String(formData.get("author") ?? "").trim() || null,
      category: formData.get("category"),
      purchaseDate: String(formData.get("purchaseDate") ?? ""),
      activeCopies: formData.get("activeCopies"),
      inactiveCopies: formData.get("inactiveCopies"),
      comments: String(formData.get("comments") ?? "").trim() || null,
    };
    const result = libraryBookCreateSchema.safeParse(input);
    if (!result.success) {
      setFormError(result.error.issues[0]?.message ?? "তথ্য যাচাই করুন।");
      return;
    }

    const onSuccess = () => setOpen(false);
    if (editing) {
      updateBook.mutate(
        { id: editing.id, data: result.data },
        { onSuccess },
      );
    } else {
      createBook.mutate(result.data, { onSuccess });
    }
  };

  return (
    <>
      <section className="mb-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
        <FinanceMetric
          title="বইয়ের শিরোনাম"
          value={numberFormat.format(rows.length)}
          detail="নির্বাচিত তালিকার বই"
          icon={BookOpen}
        />
        <FinanceMetric
          title="সচল কপি"
          value={numberFormat.format(activeCopies)}
          detail="ব্যবহারযোগ্য কপি"
          icon={BookPlus}
        />
        <FinanceMetric
          title="নিষ্ক্রিয় কপি"
          value={numberFormat.format(inactiveCopies)}
          detail="মেরামত বা অনুপযোগী কপি"
          icon={BookOpen}
          tone="amber"
        />
      </section>

      <Card className="mb-3 rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
        <CardContent className="grid gap-2 p-3 sm:grid-cols-[minmax(220px,1fr)_minmax(180px,0.5fr)_auto] sm:p-4">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="বই বা লেখকের নাম খুঁজুন"
              aria-label="বই খুঁজুন"
              className="h-9 bg-white pl-9 text-xs"
            />
          </div>
          <Select
            value={category}
            onValueChange={(value) => {
              setCategory(value ?? "all");
              setPage(1);
            }}
          >
            <SelectTrigger className="h-9 w-full bg-white text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">সকল বিভাগ</SelectItem>
              {libraryCategories.map((item) => (
                <SelectItem key={item} value={item}>
                  {item}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button permissionAction="create" className="h-9 text-xs" onClick={() => openForm()}>
            <BookPlus /> নতুন বই
          </Button>
        </CardContent>
      </Card>

      {books.isError && (
        <div className="mb-3">
          <FinanceNotice error message={getApiErrorMessage(books.error)} />
        </div>
      )}
      {mutationError && (
        <div className="mb-3">
          <FinanceNotice error message={getApiErrorMessage(mutationError)} />
        </div>
      )}

      <FinanceTableFrame
        title="বইয়ের তালিকা"
        description="বইয়ের বিভাগ, সংগ্রহের তারিখ ও কপির বর্তমান অবস্থা"
        count={rows.length}
      >
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>বইয়ের নাম</TableHead>
                <TableHead>বিভাগ</TableHead>
                <TableHead>ক্রয়ের তারিখ</TableHead>
                <TableHead className="text-right">সচল</TableHead>
                <TableHead className="text-right">নিষ্ক্রিয়</TableHead>
                <TableHead>মন্তব্য</TableHead>
                <TableHead className="text-right">অ্যাকশন</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {books.isPending ? (
                <TableRow>
                  <TableCell colSpan={7}>
                    <EmptyFinanceRows>বইয়ের তথ্য লোড হচ্ছে…</EmptyFinanceRows>
                  </TableCell>
                </TableRow>
              ) : pageRows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7}>
                    <EmptyFinanceRows>
                      কোনো বইয়ের তথ্য পাওয়া যায়নি।
                    </EmptyFinanceRows>
                  </TableCell>
                </TableRow>
              ) : (
                pageRows.map((book) => (
                  <TableRow key={book.id}>
                    <TableCell className="min-w-40">
                      <span className="block text-xs font-semibold">
                        {book.title}
                      </span>
                      <span className="text-[10px] text-muted-foreground">
                        {book.author || "লেখকের নাম দেওয়া হয়নি"}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className="rounded-full bg-emerald-100 px-2 py-1 text-[10px]">
                        {book.category}
                      </span>
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-xs">
                      {formatDate(book.purchaseDate)}
                    </TableCell>
                    <TableCell className="text-right text-xs font-semibold">
                      {numberFormat.format(book.activeCopies)}
                    </TableCell>
                    <TableCell className="text-right text-xs">
                      {numberFormat.format(book.inactiveCopies)}
                    </TableCell>
                    <TableCell className="max-w-44 truncate text-xs text-muted-foreground">
                      {book.comments || "—"}
                    </TableCell>
                    <TableCell>
                      <RecordActions
                        title="বই"
                        onEdit={() => openForm(book)}
                        onDelete={() => setDeletingId(book.id)}
                        deleteOpen={deletingId === book.id}
                        onDeleteOpenChange={(value) =>
                          !value && setDeletingId(null)
                        }
                        deleting={removeBook.isPending}
                        onConfirmDelete={() =>
                          removeBook.mutate(book.id, {
                            onSuccess: () => setDeletingId(null),
                          })
                        }
                      />
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
        <FinancePagination
          page={visiblePage}
          pageCount={pageCount}
          onChange={setPage}
          disabled={books.isPending}
        />
      </FinanceTableFrame>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent className="overflow-y-auto sm:max-w-lg">
          <SheetHeader>
            <SheetTitle>{editing ? "বই সম্পাদনা" : "নতুন বই যোগ"}</SheetTitle>
            <SheetDescription>
              বইয়ের তথ্য দিয়ে লাইব্রেরির তালিকায় সংরক্ষণ করুন।
            </SheetDescription>
          </SheetHeader>
          <form
            key={editing?.id ?? "new"}
            onSubmit={submit}
            className="space-y-3 px-4 pb-5"
          >
            <label className="block space-y-1 text-xs">
              বইয়ের নাম
              <Input
                name="title"
                required
                defaultValue={editing?.title}
                className="bg-white"
              />
            </label>
            <label className="block space-y-1 text-xs">
              লেখকের নাম (ঐচ্ছিক)
              <Input
                name="author"
                defaultValue={editing?.author ?? ""}
                className="bg-white"
              />
            </label>
            <label className="block space-y-1 text-xs">
              বিভাগ
              <select
                name="category"
                required
                defaultValue={editing?.category ?? libraryCategories[0]}
                className="h-9 w-full rounded-md border border-input bg-white px-2 text-xs"
              >
                {libraryCategories.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>
            <label className="block space-y-1 text-xs">
              ক্রয়ের তারিখ
              <Input
                name="purchaseDate"
                type="date"
                required
                defaultValue={editing?.purchaseDate.slice(0, 10)}
                className="bg-white"
              />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block space-y-1 text-xs">
                সচল কপি
                <Input
                  name="activeCopies"
                  type="number"
                  min="0"
                  step="1"
                  required
                  defaultValue={editing?.activeCopies ?? 0}
                  className="bg-white"
                />
              </label>
              <label className="block space-y-1 text-xs">
                নিষ্ক্রিয় কপি
                <Input
                  name="inactiveCopies"
                  type="number"
                  min="0"
                  step="1"
                  required
                  defaultValue={editing?.inactiveCopies ?? 0}
                  className="bg-white"
                />
              </label>
            </div>
            <label className="block space-y-1 text-xs">
              মন্তব্য (ঐচ্ছিক)
              <textarea
                name="comments"
                rows={3}
                defaultValue={editing?.comments ?? ""}
                className="w-full rounded-md border border-input bg-white px-2 py-2 text-xs"
              />
            </label>
            {formError && <FinanceNotice error message={formError} />}
            {(createBook.error ?? updateBook.error) && (
              <FinanceNotice
                error
                message={getApiErrorMessage(
                  createBook.error ?? updateBook.error,
                )}
              />
            )}
            {(createBook.isPending || updateBook.isPending) && (
              <FinanceNotice message="তথ্য সংরক্ষণ হচ্ছে…" />
            )}
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
              >
                বাতিল
              </Button>
              <Button
                permissionAction={editing ? "update" : "create"}
                type="submit"
                disabled={createBook.isPending || updateBook.isPending}
              >
                {editing ? "হালনাগাদ" : "সংরক্ষণ"}
              </Button>
            </div>
          </form>
        </SheetContent>
      </Sheet>
    </>
  );
}
