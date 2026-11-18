"use client";

import { useState, type FormEvent } from "react";
import { Eye, EyeOff, KeyRound } from "lucide-react";
import { getApiErrorMessage } from "@/server/api-client";
import { useChangePassword } from "@/hooks/api-hooks";
import { changePasswordSchema } from "@/validators/auth";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

export function PasswordChangeDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const changePassword = useChangePassword();
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);

  const handleOpenChange = (nextOpen: boolean) => {
    onOpenChange(nextOpen);
    if (!nextOpen) {
      setError("");
      setSuccess("");
      setShowCurrent(false);
      setShowNew(false);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    const form = new FormData(event.currentTarget);
    const input = {
      currentPassword: String(form.get("currentPassword") ?? ""),
      newPassword: String(form.get("newPassword") ?? ""),
      confirmPassword: String(form.get("confirmPassword") ?? ""),
    };
    const parsed = changePasswordSchema.safeParse(input);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "সঠিক তথ্য দিন");
      return;
    }

    changePassword.mutate(parsed.data, {
      onSuccess: () => {
        setSuccess("পাসওয়ার্ড সফলভাবে পরিবর্তন করা হয়েছে");
        event.currentTarget.reset();
      },
      onError: (mutationError) =>
        setError(getApiErrorMessage(mutationError)),
    });
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader className="pr-8">
          <DialogTitle className="flex items-center gap-2">
            <KeyRound className="size-4" /> পাসওয়ার্ড পরিবর্তন
          </DialogTitle>
          <DialogDescription>
            নিরাপত্তার জন্য বর্তমান পাসওয়ার্ড এবং নতুন পাসওয়ার্ড দিন।
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-3">
          <label className="block space-y-1 text-xs">
            বর্তমান পাসওয়ার্ড
            <span className="relative block">
              <Input
                name="currentPassword"
                type={showCurrent ? "text" : "password"}
                autoComplete="current-password"
                required
                className="pr-10"
              />
              <button
                type="button"
                onClick={() => setShowCurrent((visible) => !visible)}
                className="absolute right-2 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-md text-muted-foreground"
                aria-label={showCurrent ? "পাসওয়ার্ড লুকান" : "পাসওয়ার্ড দেখান"}
              >
                {showCurrent ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </span>
          </label>

          <label className="block space-y-1 text-xs">
            নতুন পাসওয়ার্ড
            <span className="relative block">
              <Input
                name="newPassword"
                type={showNew ? "text" : "password"}
                autoComplete="new-password"
                required
                minLength={12}
                className="pr-10"
              />
              <button
                type="button"
                onClick={() => setShowNew((visible) => !visible)}
                className="absolute right-2 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-md text-muted-foreground"
                aria-label={showNew ? "পাসওয়ার্ড লুকান" : "পাসওয়ার্ড দেখান"}
              >
                {showNew ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </span>
          </label>

          <label className="block space-y-1 text-xs">
            নতুন পাসওয়ার্ড নিশ্চিত করুন
            <Input
              name="confirmPassword"
              type={showNew ? "text" : "password"}
              autoComplete="new-password"
              required
              minLength={12}
            />
          </label>

          {error && (
            <p className="rounded-md bg-destructive/10 px-3 py-2 text-xs text-destructive">
              {error}
            </p>
          )}
          {success && (
            <p className="rounded-md bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
              {success}
            </p>
          )}

          <div className="flex justify-end gap-2 pt-1">
            <Button type="button" variant="outline" onClick={() => handleOpenChange(false)}>
              বন্ধ করুন
            </Button>
            <Button type="submit" disabled={changePassword.isPending}>
              {changePassword.isPending ? "পরিবর্তন হচ্ছে…" : "পাসওয়ার্ড পরিবর্তন করুন"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
