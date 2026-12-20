"use client";

import { useMemo, useState, type FormEvent } from "react";
import { Boxes, Plus, Search, Wrench } from "lucide-react";
import { getApiErrorMessage } from "@/server/api-client";
import { assetHooks, useAllAssets } from "@/hooks/api-hooks";
import {
  assetCategories,
  assetCreateSchema,
  type AssetCreate,
} from "@/validators/assets";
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

type Asset = AssetCreate & { id: string };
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

export function AssetsPage() {
  const assets = useAllAssets();
  const createAsset = assetHooks.useCreate();
  const updateAsset = assetHooks.useUpdate();
  const removeAsset = assetHooks.useDelete();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Asset | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [formError, setFormError] = useState("");

  const records = assets.data?.data as Asset[] | undefined;
  const rows = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return (records ?? [])
      .filter((asset) => {
        const matchesSearch =
          !query ||
          [
            asset.name,
            asset.category,
            asset.storageLocation,
            asset.comments ?? "",
          ]
            .join(" ")
            .toLocaleLowerCase()
            .includes(query);
        return (
          matchesSearch &&
          (category === "all" || asset.category === category)
        );
      })
      .sort((a, b) => b.purchaseDate.localeCompare(a.purchaseDate));
  }, [records, search, category]);
  const pageCount = Math.ceil(rows.length / pageSize);
  const visiblePage = Math.min(page, Math.max(pageCount, 1));
  const pageRows = rows.slice(
    (visiblePage - 1) * pageSize,
    visiblePage * pageSize,
  );
  const activeQuantity = rows.reduce(
    (total, asset) => total + asset.activeQuantity,
    0,
  );
  const inactiveQuantity = rows.reduce(
    (total, asset) => total + asset.inactiveQuantity,
    0,
  );
  const repairableQuantity = rows.reduce(
    (total, asset) => total + asset.repairableQuantity,
    0,
  );
  const mutationError =
    createAsset.error ?? updateAsset.error ?? removeAsset.error;

  const openForm = (asset?: Asset) => {
    setEditing(asset ?? null);
    setFormError("");
    setOpen(true);
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const input = {
      name: String(formData.get("name") ?? ""),
      category: formData.get("category"),
      activeQuantity: formData.get("activeQuantity"),
      inactiveQuantity: formData.get("inactiveQuantity"),
      repairableQuantity: formData.get("repairableQuantity"),
      purchaseDate: String(formData.get("purchaseDate") ?? ""),
      storageLocation: String(formData.get("storageLocation") ?? ""),
      comments: String(formData.get("comments") ?? "").trim() || null,
    };
    const result = assetCreateSchema.safeParse(input);
    if (!result.success) {
      setFormError(result.error.issues[0]?.message ?? "তথ্য যাচাই করুন।");
      return;
    }

    const onSuccess = () => setOpen(false);
    if (editing) {
      updateAsset.mutate(
        { id: editing.id, data: result.data },
        { onSuccess },
      );
    } else {
      createAsset.mutate(result.data, { onSuccess });
    }
  };

  return (
    <>
      <section className="mb-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
        <FinanceMetric
          title="সচল সম্পদ"
          value={numberFormat.format(activeQuantity)}
          detail="ব্যবহারযোগ্য মোট সংখ্যা"
          icon={Boxes}
        />
        <FinanceMetric
          title="নিষ্ক্রিয় সম্পদ"
          value={numberFormat.format(inactiveQuantity)}
          detail="বর্তমানে ব্যবহার হচ্ছে না"
          icon={Boxes}
          tone="amber"
        />
        <FinanceMetric
          title="মেরামতযোগ্য সম্পদ"
          value={numberFormat.format(repairableQuantity)}
          detail="মেরামতের জন্য চিহ্নিত"
          icon={Wrench}
          tone="red"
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
              placeholder="সম্পদ বা সংরক্ষণের স্থান খুঁজুন"
              aria-label="সম্পদ খুঁজুন"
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
              {assetCategories.map((item) => (
                <SelectItem key={item} value={item}>
                  {item}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button permissionAction="create" className="h-9 text-xs" onClick={() => openForm()}>
            <Plus /> নতুন সম্পদ
          </Button>
        </CardContent>
      </Card>

      {assets.isError && (
        <div className="mb-3">
          <FinanceNotice error message={getApiErrorMessage(assets.error)} />
        </div>
      )}
      {mutationError && (
        <div className="mb-3">
          <FinanceNotice error message={getApiErrorMessage(mutationError)} />
        </div>
      )}

      <FinanceTableFrame
        title="মাদরাসার সম্পদ"
        description="বিভাগ, পরিমাণ, ক্রয়ের তারিখ এবং সংরক্ষণের স্থান"
        count={rows.length}
      >
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>সম্পদের নাম</TableHead>
                <TableHead>বিভাগ</TableHead>
                <TableHead>ক্রয়ের তারিখ</TableHead>
                <TableHead className="text-right">সচল</TableHead>
                <TableHead className="text-right">নিষ্ক্রিয়</TableHead>
                <TableHead className="text-right">মেরামতযোগ্য</TableHead>
                <TableHead>সংরক্ষণের স্থান</TableHead>
                <TableHead>মন্তব্য</TableHead>
                <TableHead className="text-right">অ্যাকশন</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {assets.isPending ? (
                <TableRow>
                  <TableCell colSpan={9}>
                    <EmptyFinanceRows>
                      সম্পদের তথ্য লোড হচ্ছে…
                    </EmptyFinanceRows>
                  </TableCell>
                </TableRow>
              ) : pageRows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9}>
                    <EmptyFinanceRows>
                      কোনো সম্পদের তথ্য পাওয়া যায়নি।
                    </EmptyFinanceRows>
                  </TableCell>
                </TableRow>
              ) : (
                pageRows.map((asset) => (
                  <TableRow key={asset.id}>
                    <TableCell className="min-w-36 text-xs font-semibold">
                      {asset.name}
                    </TableCell>
                    <TableCell>
                      <span className="rounded-full bg-emerald-100 px-2 py-1 text-[10px]">
                        {asset.category}
                      </span>
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-xs">
                      {formatDate(asset.purchaseDate)}
                    </TableCell>
                    <TableCell className="text-right text-xs font-semibold">
                      {numberFormat.format(asset.activeQuantity)}
                    </TableCell>
                    <TableCell className="text-right text-xs">
                      {numberFormat.format(asset.inactiveQuantity)}
                    </TableCell>
                    <TableCell className="text-right text-xs">
                      {numberFormat.format(asset.repairableQuantity)}
                    </TableCell>
                    <TableCell className="min-w-32 text-xs">
                      {asset.storageLocation}
                    </TableCell>
                    <TableCell className="max-w-40 truncate text-xs text-muted-foreground">
                      {asset.comments || "—"}
                    </TableCell>
                    <TableCell>
                      <RecordActions
                        title="সম্পদ"
                        onEdit={() => openForm(asset)}
                        onDelete={() => setDeletingId(asset.id)}
                        deleteOpen={deletingId === asset.id}
                        onDeleteOpenChange={(value) =>
                          !value && setDeletingId(null)
                        }
                        deleting={removeAsset.isPending}
                        onConfirmDelete={() =>
                          removeAsset.mutate(asset.id, {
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
          disabled={assets.isPending}
        />
      </FinanceTableFrame>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent className="overflow-y-auto sm:max-w-lg">
          <SheetHeader>
            <SheetTitle>
              {editing ? "সম্পদ সম্পাদনা" : "নতুন সম্পদ যোগ"}
            </SheetTitle>
            <SheetDescription>
              সম্পদের তথ্য দিয়ে তালিকায় সংরক্ষণ করুন।
            </SheetDescription>
          </SheetHeader>
          <form
            key={editing?.id ?? "new"}
            onSubmit={submit}
            className="space-y-3 px-4 pb-5"
          >
            <label className="block space-y-1 text-xs">
              সম্পদের নাম
              <Input
                name="name"
                required
                defaultValue={editing?.name}
                className="bg-white"
              />
            </label>
            <label className="block space-y-1 text-xs">
              বিভাগ
              <select
                name="category"
                required
                defaultValue={editing?.category ?? assetCategories[0]}
                className="h-9 w-full rounded-md border border-input bg-white px-2 text-xs"
              >
                {assetCategories.map((item) => (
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
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <label className="block space-y-1 text-xs">
                সচল সংখ্যা
                <Input
                  name="activeQuantity"
                  type="number"
                  min="0"
                  step="1"
                  required
                  defaultValue={editing?.activeQuantity ?? 0}
                  className="bg-white"
                />
              </label>
              <label className="block space-y-1 text-xs">
                নিষ্ক্রিয় সংখ্যা
                <Input
                  name="inactiveQuantity"
                  type="number"
                  min="0"
                  step="1"
                  required
                  defaultValue={editing?.inactiveQuantity ?? 0}
                  className="bg-white"
                />
              </label>
              <label className="block space-y-1 text-xs">
                মেরামতযোগ্য সংখ্যা
                <Input
                  name="repairableQuantity"
                  type="number"
                  min="0"
                  step="1"
                  required
                  defaultValue={editing?.repairableQuantity ?? 0}
                  className="bg-white"
                />
              </label>
            </div>
            <label className="block space-y-1 text-xs">
              সংরক্ষণের স্থান
              <Input
                name="storageLocation"
                required
                defaultValue={editing?.storageLocation}
                className="bg-white"
              />
            </label>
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
            {(createAsset.error ?? updateAsset.error) && (
              <FinanceNotice
                error
                message={getApiErrorMessage(
                  createAsset.error ?? updateAsset.error,
                )}
              />
            )}
            {(createAsset.isPending || updateAsset.isPending) && (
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
                disabled={createAsset.isPending || updateAsset.isPending}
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
