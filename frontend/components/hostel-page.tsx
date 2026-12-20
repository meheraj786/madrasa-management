"use client";

import { useDeferredValue, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BedDouble,
  Building2,
  House,
  Search,
  Trash2,
  UsersRound,
  UserRoundPlus,
} from "lucide-react";
import { getApiErrorMessage } from "@/server/api-client";
import {
  hostelRoomHooks,
  studentHostelHooks,
  useHostelAllocations,
  useHostelRooms,
  useHostelStats,
} from "@/hooks/api-hooks";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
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

const numberFormat = new Intl.NumberFormat("bn-BD");

function StatCard({
  title,
  value,
  note,
  icon: Icon,
  tone = "green",
}: {
  title: string;
  value: number | undefined;
  note: string;
  icon: typeof House;
  tone?: "green" | "amber" | "teal";
}) {
  const color = {
    green: "bg-emerald-100 text-primary",
    amber: "bg-amber-100 text-amber-800",
    teal: "bg-teal-100 text-teal-800",
  }[tone];
  return (
    <Card className="rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
      <CardContent className="p-3.5">
        <div className="flex items-start justify-between gap-2">
          <p className="text-[11px] font-medium text-muted-foreground">
            {title}
          </p>
          <span
            className={`grid size-7 place-items-center rounded-md ${color}`}
          >
            <Icon className="size-4" />
          </span>
        </div>
        <p className="mt-2 text-2xl font-bold leading-none text-emerald-950">
          {value === undefined ? "—" : numberFormat.format(value)}
          <span className="ml-1 text-[10px] font-medium text-muted-foreground">
            টি / জন
          </span>
        </p>
        <p className="mt-1.5 text-[9px] text-muted-foreground">{note}</p>
      </CardContent>
    </Card>
  );
}

export function HostelPage() {
  const [roomPage, setRoomPage] = useState(1);
  const [allocationPage, setAllocationPage] = useState(1);
  const [search, setSearch] = useState("");
  const [floor, setFloor] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [roomId, setRoomId] = useState("all");
  const [deleteRoomId, setDeleteRoomId] = useState<string | null>(null);
  const [deleteAllocationId, setDeleteAllocationId] = useState<string | null>(
    null,
  );
  const deferredSearch = useDeferredValue(search.trim());
  const roomQuery = useHostelRooms({
    page: roomPage,
    limit: 10,
    q: deferredSearch || undefined,
    floor: floor || undefined,
    isActive: activeFilter === "all" ? undefined : activeFilter === "active",
  });
  const stats = useHostelStats();
  const rooms = hostelRoomHooks.useList({ page: 1, limit: 100 });
  const allocationQuery = useHostelAllocations({
    page: allocationPage,
    limit: 10,
    q: deferredSearch || undefined,
    roomId: roomId === "all" ? undefined : roomId,
    isActive: activeFilter === "all" ? undefined : activeFilter === "active",
  });
  const removeRoom = hostelRoomHooks.useDelete();
  const removeAllocation = studentHostelHooks.useDelete();
  const roomRows = roomQuery.data?.data ?? [];
  const roomPagination = roomQuery.data?.pagination;
  const allocationRows = allocationQuery.data?.data ?? [];
  const allocationPagination = allocationQuery.data?.pagination;

  const resetFilters = () => {
    setSearch("");
    setFloor("");
    setActiveFilter("all");
    setRoomId("all");
    setRoomPage(1);
    setAllocationPage(1);
  };

  return (
    <>
      <section className="mb-3 grid grid-cols-2 gap-2 xl:grid-cols-4">
        <StatCard
          title="মোট আবাসিক কক্ষ"
          value={stats.data?.totalRooms}
          note={`${numberFormat.format(stats.data?.activeRooms ?? 0)} টি সক্রিয় কক্ষ`}
          icon={House}
        />
        <StatCard
          title="মোট শয্যা ধারণক্ষমতা"
          value={stats.data?.totalBeds}
          note="সকল কক্ষের ধারণক্ষমতা"
          icon={BedDouble}
          tone="teal"
        />
        <StatCard
          title="দখলকৃত শয্যা"
          value={stats.data?.occupiedBeds}
          note={`${numberFormat.format(stats.data?.occupancyPercentage ?? 0)}% ধারণক্ষমতা ব্যবহৃত`}
          icon={UsersRound}
        />
        <StatCard
          title="খালি শয্যা"
          value={stats.data?.availableBeds}
          note={`${numberFormat.format(stats.data?.inactiveAllocations ?? 0)} টি নিষ্ক্রিয় বরাদ্দ`}
          icon={Building2}
          tone="amber"
        />
      </section>

      <Card className="mb-3 rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
        <CardContent className="grid gap-3 p-3 sm:grid-cols-2 sm:p-4">
          <div>
            <div className="mb-1 flex justify-between text-[10px]">
              <span>আবাসন ধারণক্ষমতা ব্যবহৃত</span>
              <span>
                {numberFormat.format(stats.data?.occupancyPercentage ?? 0)}%
              </span>
            </div>
            <Progress
              value={Math.min(stats.data?.occupancyPercentage ?? 0, 100)}
              className="h-2 bg-emerald-100"
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-end">
            <Badge
              variant="secondary"
              className="border-0 bg-emerald-100 text-emerald-900"
            >
              সক্রিয় বরাদ্দ {numberFormat.format(stats.data?.occupiedBeds ?? 0)}{" "}
              জন
            </Badge>
            <Button
              permissionAction="create"
              render={<Link href="/hostel/allocations/new" />}
              size="sm"
              className="h-8 rounded-md text-[10px]"
            >
              <UserRoundPlus /> নতুন আবাসিক ভর্তি
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card className="rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
        <CardContent className="space-y-3 p-3 sm:p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold">আবাসিক শিক্ষার্থী ও কক্ষ</h2>
              <p className="text-[10px] text-muted-foreground">
                সক্রিয় বরাদ্দ এবং কক্ষের ব্যবহার
              </p>
            </div>
            <Button
              permissionAction="create"
              render={<Link href="/hostel/rooms/new" />}
              size="sm"
              className="h-8 rounded-md text-[10px]"
            >
              <House /> নতুন কক্ষ
            </Button>
          </div>
          <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-[minmax(220px,1fr)_minmax(150px,0.55fr)_minmax(150px,0.55fr)_minmax(150px,0.55fr)]">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setRoomPage(1);
                  setAllocationPage(1);
                }}
                placeholder="কক্ষ, শিক্ষার্থী বা ছাত্র আইডি খুঁজুন"
                aria-label="হোস্টেল খুঁজুন"
                className="h-9 rounded-md bg-white pl-9 text-xs"
              />
            </div>
            <Input
              value={floor}
              onChange={(event) => {
                setFloor(event.target.value);
                setRoomPage(1);
              }}
              placeholder="তলা দিয়ে ফিল্টার"
              aria-label="তলা দিয়ে ফিল্টার"
              className="h-9 rounded-md bg-white text-xs"
            />
            <Select
              value={roomId}
              itemToStringLabel={(value) => {
                if (value === "all") return "সকল কক্ষ";
                const room = rooms.data?.data.find(
                  (item) => item.id === value,
                );
                return room
                  ? `কক্ষ ${room.roomNumber}`
                  : "কক্ষ নির্বাচন করুন";
              }}
              onValueChange={(value) => {
                setRoomId(value ?? "all");
                setAllocationPage(1);
              }}
            >
              <SelectTrigger className="h-9 w-full rounded-md bg-white text-xs">
                <SelectValue>
                  {roomId === "all"
                    ? "সকল কক্ষ"
                    : `কক্ষ ${
                        rooms.data?.data.find((item) => item.id === roomId)
                          ?.roomNumber ?? ""
                      }`}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">সকল কক্ষ</SelectItem>
                {(rooms.data?.data ?? []).map((room) => (
                  <SelectItem key={room.id} value={room.id}>
                    কক্ষ {room.roomNumber}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={activeFilter}
              onValueChange={(value) => {
                setActiveFilter(value ?? "all");
                setRoomPage(1);
                setAllocationPage(1);
              }}
            >
              <SelectTrigger className="h-9 w-full rounded-md bg-white text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">সকল অবস্থা</SelectItem>
                <SelectItem value="active">সক্রিয়</SelectItem>
                <SelectItem value="inactive">নিষ্ক্রিয়</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex justify-end">
            <Button
              permissionAction="update"
              variant="ghost"
              size="sm"
              className="h-8 text-[10px]"
              onClick={resetFilters}
            >
              ফিল্টার মুছুন
            </Button>
          </div>
          {roomQuery.isError && (
            <p
              role="alert"
              className="rounded-md bg-destructive/10 px-3 py-2 text-xs text-destructive"
            >
              {getApiErrorMessage(roomQuery.error)}
            </p>
          )}
          {allocationQuery.isError && (
            <p
              role="alert"
              className="rounded-md bg-destructive/10 px-3 py-2 text-xs text-destructive"
            >
              {getApiErrorMessage(allocationQuery.error)}
            </p>
          )}
          <div className="grid gap-3 xl:grid-cols-2">
            <div className="overflow-hidden rounded-md border border-emerald-900/5">
              <Table className="min-w-120 text-[10px]">
                <TableHeader>
                  <TableRow className="border-0 bg-[#e2f7ec] hover:bg-[#e2f7ec]">
                    <TableHead>কক্ষ</TableHead>
                    <TableHead>তলা</TableHead>
                    <TableHead>শয্যা ব্যবহার</TableHead>
                    <TableHead>অবস্থা</TableHead>
                    <TableHead className="text-right">কার্যক্রম</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {roomQuery.isPending ? (
                    <TableRow>
                      <TableCell
                        colSpan={5}
                        className="h-24 text-center text-muted-foreground"
                      >
                        কক্ষ লোড হচ্ছে…
                      </TableCell>
                    </TableRow>
                  ) : roomRows.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={5}
                        className="h-24 text-center text-muted-foreground"
                      >
                        কক্ষ পাওয়া যায়নি
                      </TableCell>
                    </TableRow>
                  ) : (
                    roomRows.map((room) => (
                      <TableRow key={room.id}>
                        <TableCell className="font-semibold">
                          {room.roomNumber}
                        </TableCell>
                        <TableCell>{room.floor}</TableCell>
                        <TableCell>
                          {numberFormat.format(room.allocations)} /{" "}
                          {numberFormat.format(room.capacity)}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="secondary"
                            className={
                              room.isActive
                                ? "border-0 bg-emerald-100 text-emerald-900"
                                : "border-0 bg-amber-100 text-amber-900"
                            }
                          >
                            {room.isActive ? "সক্রিয়" : "নিষ্ক্রিয়"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            permissionAction="update"
                            variant="ghost"
                            size="icon-sm"
                            aria-label="কক্ষ সম্পাদনা"
                            render={
                              <Link href={`/hostel/rooms/${room.id}/edit`} />
                            }
                          >
                            <House />
                          </Button>
                          <Button
                            permissionAction="update"
                            variant="ghost"
                            size="icon-sm"
                            aria-label="কক্ষ মুছুন"
                            onClick={() => setDeleteRoomId(room.id)}
                          >
                            <Trash2 />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
            <div className="overflow-hidden rounded-md border border-emerald-900/5">
              <Table className="min-w-140 text-[10px]">
                <TableHeader>
                  <TableRow className="border-0 bg-[#e2f7ec] hover:bg-[#e2f7ec]">
                    <TableHead>ছাত্র আইডি</TableHead>
                    <TableHead>শিক্ষার্থী</TableHead>
                    <TableHead>কক্ষ / বেড</TableHead>
                    <TableHead>যোগাযোগ</TableHead>
                    <TableHead>অবস্থা</TableHead>
                    <TableHead className="text-right">কার্যক্রম</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {allocationQuery.isPending ? (
                    <TableRow>
                      <TableCell
                        colSpan={6}
                        className="h-24 text-center text-muted-foreground"
                      >
                        বরাদ্দ লোড হচ্ছে…
                      </TableCell>
                    </TableRow>
                  ) : allocationRows.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={6}
                        className="h-24 text-center text-muted-foreground"
                      >
                        আবাসিক বরাদ্দ পাওয়া যায়নি
                      </TableCell>
                    </TableRow>
                  ) : (
                    allocationRows.map((allocation) => (
                      <TableRow key={allocation.id}>
                        <TableCell className="font-mono text-primary">
                          {allocation.student.studentId}
                        </TableCell>
                        <TableCell>
                          <span className="block font-semibold">
                            {allocation.student.nameBn}
                          </span>
                          <span className="text-[9px] text-muted-foreground">
                            {allocation.student.name}
                          </span>
                        </TableCell>
                        <TableCell>
                          কক্ষ {allocation.room.roomNumber} · বেড{" "}
                          {allocation.bedNumber}
                        </TableCell>
                        <TableCell>
                          {allocation.student.guardianPhone}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="secondary"
                            className={
                              allocation.isActive
                                ? "border-0 bg-emerald-100 text-emerald-900"
                                : "border-0 bg-amber-100 text-amber-900"
                            }
                          >
                            {allocation.isActive ? "আবাসিক" : "মুক্ত"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            permissionAction="delete"
                            variant="ghost"
                            size="icon-sm"
                            aria-label="বরাদ্দ সম্পাদনা"
                            render={
                              <Link
                                href={`/hostel/allocations/${allocation.id}/edit`}
                              />
                            }
                          >
                            <House />
                          </Button>
                          <Button
                            permissionAction="delete"
                            variant="ghost"
                            size="icon-sm"
                            aria-label="বরাদ্দ মুছুন"
                            onClick={() => setDeleteAllocationId(allocation.id)}
                          >
                            <Trash2 />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
          <div className="grid gap-3 xl:grid-cols-2">
            <div className="flex items-center justify-between">
              <p className="text-[10px] text-muted-foreground">
                কক্ষ পৃষ্ঠা {numberFormat.format(roomPage)} /{" "}
                {numberFormat.format(
                  Math.max(roomPagination?.pageCount ?? 0, 1),
                )}
              </p>
              <div className="flex gap-2">
                <Button
                  permissionAction="delete"
                  variant="outline"
                  size="sm"
                  className="h-8 text-[10px]"
                  disabled={roomPage <= 1 || roomQuery.isPending}
                  onClick={() =>
                    setRoomPage((current) => Math.max(1, current - 1))
                  }
                >
                  <ArrowLeft /> আগের
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 text-[10px]"
                  disabled={
                    !roomPagination || roomPage >= roomPagination.pageCount
                  }
                  onClick={() => setRoomPage((current) => current + 1)}
                >
                  পরের <ArrowRight />
                </Button>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <p className="text-[10px] text-muted-foreground">
                বরাদ্দ পৃষ্ঠা {numberFormat.format(allocationPage)} /{" "}
                {numberFormat.format(
                  Math.max(allocationPagination?.pageCount ?? 0, 1),
                )}
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 text-[10px]"
                  disabled={allocationPage <= 1 || allocationQuery.isPending}
                  onClick={() =>
                    setAllocationPage((current) => Math.max(1, current - 1))
                  }
                >
                  <ArrowLeft /> আগের
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 text-[10px]"
                  disabled={
                    !allocationPagination ||
                    allocationPage >= allocationPagination.pageCount
                  }
                  onClick={() => setAllocationPage((current) => current + 1)}
                >
                  পরের <ArrowRight />
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
      <AlertDialog
        open={Boolean(deleteRoomId)}
        onOpenChange={(open) => {
          if (!open) setDeleteRoomId(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>কক্ষ মুছে ফেলবেন?</AlertDialogTitle>
            <AlertDialogDescription>
              কক্ষে বরাদ্দ থাকলে ডাটাবেস মুছে ফেলা প্রত্যাখ্যান করতে পারে।
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>বাতিল</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={removeRoom.isPending}
              onClick={() => {
                if (deleteRoomId)
                  removeRoom.mutate(deleteRoomId, {
                    onSuccess: () => setDeleteRoomId(null),
                  });
              }}
            >
              মুছে ফেলুন
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <AlertDialog
        open={Boolean(deleteAllocationId)}
        onOpenChange={(open) => {
          if (!open) setDeleteAllocationId(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>আবাসিক বরাদ্দ মুছবেন?</AlertDialogTitle>
            <AlertDialogDescription>
              এই শিক্ষার্থীর কক্ষ বরাদ্দ মুছে যাবে।
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>বাতিল</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={removeAllocation.isPending}
              onClick={() => {
                if (deleteAllocationId)
                  removeAllocation.mutate(deleteAllocationId, {
                    onSuccess: () => setDeleteAllocationId(null),
                  });
              }}
            >
              বরাদ্দ মুছুন
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
