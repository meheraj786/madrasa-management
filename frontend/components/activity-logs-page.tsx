"use client";

import { useState } from "react";
import { ClipboardCheck } from "lucide-react";
import { useActivityLogs } from "@/hooks/api-hooks";
import { getApiErrorMessage } from "@/server/api-client";
import { moduleLabels } from "@/lib/admin-permissions";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  FinanceNotice,
  FinancePagination,
} from "@/components/finance-ui";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const actionLabels = {
  create: "তৈরি",
  update: "সম্পাদনা",
  delete: "মুছে ফেলা",
} as const;

const formatDateTime = (value: string) =>
  new Intl.DateTimeFormat("bn-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
  }).format(new Date(value));

export function ActivityLogsPage() {
  const [page, setPage] = useState(1);
  const logsQuery = useActivityLogs(page);
  const logs = logsQuery.data?.data ?? [];
  const pagination = logsQuery.data?.pagination;

  return (
    <Card className="rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
      <CardHeader className="px-4 py-3">
        <CardTitle className="flex items-center gap-2 text-sm">
          <ClipboardCheck className="size-4 text-primary" />
          সাম্প্রতিক কার্যক্রম
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 px-4 pb-4">
        {logsQuery.error && (
          <FinanceNotice
            error
            message={`কার্যক্রম লগ লোড করা যায়নি: ${getApiErrorMessage(logsQuery.error)}`}
          />
        )}
        {logsQuery.isPending ? (
          <p className="py-8 text-center text-xs text-muted-foreground">
            কার্যক্রম লগ লোড হচ্ছে…
          </p>
        ) : !logsQuery.error && logs.length === 0 ? (
          <p className="py-8 text-center text-xs text-muted-foreground">
            এখনো কোনো সফল CRUD কার্যক্রম রেকর্ড হয়নি।
          </p>
        ) : (
          <>
            <div className="overflow-x-auto">
              <Table className="min-w-180">
                <TableHeader>
                  <TableRow className="bg-[#e2f7ec]">
                    <TableHead>সময়</TableHead>
                    <TableHead>অ্যাডমিন</TableHead>
                    <TableHead>মডিউল</TableHead>
                    <TableHead>কার্যক্রম</TableHead>
                    <TableHead>রেকর্ড আইডি</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {logs.map((log) => (
                    <TableRow key={log.id}>
                      <TableCell className="whitespace-nowrap text-xs">
                        {formatDateTime(log.createdAt)}
                      </TableCell>
                      <TableCell className="text-xs font-medium">
                        {log.actorName}
                      </TableCell>
                      <TableCell className="text-xs">
                        {log.module === "admins"
                          ? "অ্যাডমিন অ্যাকাউন্ট"
                          : moduleLabels[
                              log.module as keyof typeof moduleLabels
                            ] ?? log.module}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            log.action === "delete" ? "destructive" : "outline"
                          }
                        >
                          {actionLabels[log.action]}
                        </Badge>
                      </TableCell>
                      <TableCell className="max-w-64 truncate font-mono text-[10px] text-muted-foreground">
                        {log.recordId ?? "—"}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            {pagination && (
              <FinancePagination
                page={pagination.page}
                pageCount={pagination.pageCount}
                disabled={logsQuery.isFetching}
                onChange={setPage}
              />
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
