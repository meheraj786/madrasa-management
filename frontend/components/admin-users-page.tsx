"use client";

import { useState, type FormEvent } from "react";
import { Pencil, Trash2 } from "lucide-react";
import {
  permissionModules,
  createAdminSchema,
  updateAdminSchema,
  type Admin,
  type AdminPermission,
} from "@/validators/auth";
import {
  moduleLabels,
  type AdminModule,
} from "@/lib/admin-permissions";
import {
  useAdminUsers,
  useCreateAdmin,
  useDeleteAdmin,
  useUpdateAdmin,
} from "@/hooks/api-hooks";
import { getApiErrorMessage } from "@/server/api-client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { AcademicNotice } from "@/components/academic-ui";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const emptyPermission = (module: AdminModule): AdminPermission => ({
  module,
  canView: false,
  canCreate: false,
  canUpdate: false,
  canDelete: false,
});

export function AdminUsersPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [permissions, setPermissions] = useState(
    () => permissionModules.map(emptyPermission),
  );
  const [editingAdmin, setEditingAdmin] = useState<Admin | null>(null);
  const [deleteAdminId, setDeleteAdminId] = useState<string | null>(null);
  const [formError, setFormError] = useState("");
  const adminsQuery = useAdminUsers();
  const createAdmin = useCreateAdmin();
  const updateAdmin = useUpdateAdmin();
  const deleteAdmin = useDeleteAdmin();
  const admins = adminsQuery.data ?? [];
  const submitting = createAdmin.isPending || updateAdmin.isPending;

  const resetForm = () => {
    setName("");
    setEmail("");
    setPassword("");
    setPermissions(permissionModules.map(emptyPermission));
    setEditingAdmin(null);
    setFormError("");
  };

  const updatePermission = (
    module: AdminModule,
    key: keyof Omit<AdminPermission, "module" | "id" | "adminId">,
    checked: boolean,
  ) => {
    setPermissions((current) =>
      current.map((item) =>
        item.module === module ? { ...item, [key]: checked } : item,
      ),
    );
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError("");
    if (editingAdmin) {
      const parsed = updateAdminSchema.safeParse({ name, email, permissions });
      if (!parsed.success) {
        setFormError(parsed.error.issues[0]?.message ?? "তথ্য যাচাই করুন।");
        return;
      }
      updateAdmin.mutate(
        { id: editingAdmin.id, input: parsed.data },
        { onSuccess: resetForm },
      );
      return;
    }

    const parsed = createAdminSchema.safeParse({
      name,
      email,
      password,
      permissions,
    });
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? "তথ্য যাচাই করুন।");
      return;
    }
    createAdmin.mutate(parsed.data, {
      onSuccess: resetForm,
    });
  };

  const startEditing = (admin: Admin) => {
    if (admin.isSuperAdmin) return;
    setEditingAdmin(admin);
    setName(admin.name);
    setEmail(admin.email);
    setPassword("");
    setPermissions(
      permissionModules.map((module) => {
        const saved = admin.permissions.find(
          (permission) => permission.module === module,
        );
        return {
          module,
          canView: saved?.canView ?? false,
          canCreate: saved?.canCreate ?? false,
          canUpdate: saved?.canUpdate ?? false,
          canDelete: saved?.canDelete ?? false,
        };
      }),
    );
    setFormError("");
  };

  return (
    <div className="space-y-3">
      <Card className="rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
        <CardHeader className="px-4 py-3">
          <CardTitle className="text-sm">
            {editingAdmin
              ? "অ্যাডমিন ব্যবহারকারী সম্পাদনা"
              : "নতুন অ্যাডমিন ব্যবহারকারী"}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 px-4 pb-4">
          <form onSubmit={submit} className="grid gap-3 sm:grid-cols-3">
            <label className="space-y-1 text-xs">
              নাম
              <Input value={name} onChange={(event) => setName(event.target.value)} required className="bg-white" />
            </label>
            <label className="space-y-1 text-xs">
              ইমেইল
              <Input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required className="bg-white" />
            </label>
            {!editingAdmin && (
              <label className="space-y-1 text-xs">
                পাসওয়ার্ড (কমপক্ষে ১২ অক্ষর)
                <Input type="password" autoComplete="new-password" minLength={12} value={password} onChange={(event) => setPassword(event.target.value)} required className="bg-white" />
              </label>
            )}
            <div className="sm:col-span-3">
              <p className="mb-2 text-xs font-semibold">মডিউলভিত্তিক অনুমতি</p>
              <div className="overflow-x-auto rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>মডিউল</TableHead>
                      <TableHead className="text-center">দেখা</TableHead>
                      <TableHead className="text-center">তৈরি</TableHead>
                      <TableHead className="text-center">সম্পাদনা</TableHead>
                      <TableHead className="text-center">মুছুন</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {permissions.map((permission) => (
                      <TableRow key={permission.module}>
                        <TableCell className="text-xs font-medium">
                          {moduleLabels[permission.module]}
                        </TableCell>
                        {([
                          ["canView", "দেখা"],
                          ["canCreate", "তৈরি"],
                          ["canUpdate", "সম্পাদনা"],
                          ["canDelete", "মুছুন"],
                        ] as const).map(([key, label]) => (
                          <TableCell key={key} className="text-center">
                            <Checkbox
                              checked={permission[key]}
                              onCheckedChange={(checked) =>
                                updatePermission(
                                  permission.module,
                                  key,
                                  checked === true,
                                )
                              }
                              aria-label={`${moduleLabels[permission.module]}: ${label}`}
                            />
                          </TableCell>
                        ))}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
            {formError && <div className="sm:col-span-3"><AcademicNotice error>{formError}</AcademicNotice></div>}
            {createAdmin.error && <div className="sm:col-span-3"><AcademicNotice error>{getApiErrorMessage(createAdmin.error)}</AcademicNotice></div>}
            {updateAdmin.error && <div className="sm:col-span-3"><AcademicNotice error>{getApiErrorMessage(updateAdmin.error)}</AcademicNotice></div>}
            <div className="sm:col-span-3">
              <Button type="submit" disabled={submitting}>
                {submitting
                  ? "সংরক্ষণ হচ্ছে…"
                  : editingAdmin
                    ? "পরিবর্তন সংরক্ষণ"
                    : "অ্যাডমিন তৈরি করুন"}
              </Button>
              {editingAdmin && (
                <Button
                  type="button"
                  variant="outline"
                  className="ml-2"
                  disabled={submitting}
                  onClick={resetForm}
                >
                  বাতিল
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>

      <Card className="rounded-lg border-0 shadow-none ring-1 ring-emerald-900/5">
        <CardHeader className="px-4 py-3">
          <CardTitle className="text-sm">অ্যাডমিন অ্যাকাউন্টসমূহ</CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-4">
          {adminsQuery.error && <AcademicNotice error>{getApiErrorMessage(adminsQuery.error)}</AcademicNotice>}
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>নাম</TableHead>
                  <TableHead>ইমেইল</TableHead>
                  <TableHead>অ্যাক্সেস</TableHead>
                  <TableHead className="text-right">কার্যক্রম</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {adminsQuery.isPending ? (
                  <TableRow><TableCell colSpan={4} className="text-center text-xs">লোড হচ্ছে…</TableCell></TableRow>
                ) : admins.map((admin) => (
                  <TableRow key={admin.id}>
                    <TableCell className="text-xs font-medium">{admin.name}</TableCell>
                    <TableCell className="text-xs">{admin.email}</TableCell>
                    <TableCell className="text-xs">
                      {admin.isSuperAdmin
                        ? "প্রধান অ্যাডমিন"
                        : admin.permissions.filter((permission) => permission.canView).length + "টি মডিউল"}
                    </TableCell>
                    <TableCell className="text-right">
                      {!admin.isSuperAdmin && (
                        <div className="flex justify-end gap-1">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            aria-label={`${admin.name} সম্পাদনা`}
                            onClick={() => startEditing(admin)}
                          >
                            <Pencil />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            aria-label={`${admin.name} মুছুন`}
                            onClick={() => setDeleteAdminId(admin.id)}
                          >
                            <Trash2 />
                          </Button>
                        </div>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          {deleteAdmin.error && (
            <div className="mt-3">
              <AcademicNotice error>
                {getApiErrorMessage(deleteAdmin.error)}
              </AcademicNotice>
            </div>
          )}
        </CardContent>
      </Card>
      <AlertDialog
        open={Boolean(deleteAdminId)}
        onOpenChange={(open) => {
          if (!open && !deleteAdmin.isPending) {
            setDeleteAdminId(null);
            deleteAdmin.reset();
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>অ্যাডমিন অ্যাকাউন্ট মুছবেন?</AlertDialogTitle>
            <AlertDialogDescription>
              এই ব্যবহারকারীর অ্যাকাউন্ট এবং মডিউল অনুমতিগুলো স্থায়ীভাবে মুছে যাবে।
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteAdmin.isPending}>
              বাতিল
            </AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={deleteAdmin.isPending}
              onClick={() => {
                if (!deleteAdminId) return;
                deleteAdmin.mutate(deleteAdminId, {
                  onSuccess: () => {
                    setDeleteAdminId(null);
                    deleteAdmin.reset();
                  },
                });
              }}
            >
              {deleteAdmin.isPending ? "মুছে যাচ্ছে…" : "মুছে ফেলুন"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
