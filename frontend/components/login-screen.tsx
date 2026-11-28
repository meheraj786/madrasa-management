"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import {
  ArrowRightToLine,
  Eye,
  EyeOff,
  LoaderCircle,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { getApiErrorMessage } from "@/server/api-client";
import { useCurrentAdmin, useLogin } from "@/hooks/api-hooks";
import { loginSchema, type LoginInput } from "@/validators/auth";
import { Button } from "@/components/ui/button";
import { PwaInstallButton } from "@/components/pwa-install-button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

export function LoginScreen() {
  const router = useRouter();
  const login = useLogin();
  const admin = useCurrentAdmin();
  const [showPassword, setShowPassword] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  useEffect(() => {
    if (admin.isSuccess && !admin.isFetching) {
      router.replace("/dashboard");
    }
  }, [admin.isFetching, admin.isSuccess, router]);

  if (admin.isPending || admin.isSuccess) {
    return (
      <main className="mint-pattern grid min-h-screen place-items-center px-4">
        <div
          role="status"
          aria-live="polite"
          className="flex items-center gap-2 text-sm text-emerald-900"
        >
          <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
          সেশন যাচাই করা হচ্ছে…
        </div>
      </main>
    );
  }

  const onSubmit = (input: LoginInput) => {
    login.mutate(input);
  };

  return (
    <main className="mint-pattern flex min-h-screen items-center justify-center px-4 py-8 sm:px-6">
      <Card className="w-full max-w-102.5 rounded-xl border-0 px-1 py-1 shadow-[0_18px_55px_-30px_rgba(14,86,55,0.32)] ring-1 ring-emerald-950/5 sm:px-2">
        <CardHeader className="items-center px-7 pt-7 sm:px-10 sm:pt-9">
          <Image
            src="/logo.png"
            alt=""
            width={58}
            height={58}
            className="mb-3 size-14.5 rounded-2xl object-contain shadow-sm"
          />
          <p className="text-[11px] font-semibold tracking-[0.16em] text-primary/75">
            প্রশাসনিক প্যানেল
          </p>
          <h1 className="mt-1 text-center text-xl font-bold text-emerald-950">
            মাদরাসা তালীমুল ইসলাম
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            আপনার অ্যাকাউন্টে প্রবেশ করুন
          </p>
        </CardHeader>

        <CardContent className="px-7 pt-6 sm:px-10">
          <div
            className="mb-6 flex items-center gap-3 text-primary/80"
            aria-hidden="true"
          >
            <Separator className="flex-1 bg-emerald-900/10" />
            <Sparkles className="size-4" />
            <Separator className="flex-1 bg-emerald-900/10" />
          </div>

          <form className="space-y-5" onSubmit={handleSubmit(onSubmit)}>
            <div className="space-y-2">
              <Label htmlFor="email">ইমেইল</Label>
              <div className="relative">
                <Mail
                  className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <Input
                  id="email"
                  type="email"
                  autoComplete="username"
                  placeholder="admin@taleemulislam.edu.bd"
                  className="h-11 rounded-lg border-transparent bg-emerald-50 pl-10 focus-visible:border-primary"
                  aria-invalid={Boolean(errors.email)}
                  {...register("email")}
                />
              </div>
              {errors.email && (
                <p className="text-xs text-destructive">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">পাসওয়ার্ড</Label>
              <div className="relative">
                <LockKeyhole
                  className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="আপনার পাসওয়ার্ড"
                  className="h-11 rounded-lg border-transparent bg-emerald-50 pl-10 pr-11 focus-visible:border-primary"
                  aria-invalid={Boolean(errors.password)}
                  {...register("password")}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground"
                  aria-label={
                    showPassword ? "পাসওয়ার্ড লুকান" : "পাসওয়ার্ড দেখান"
                  }
                  onClick={() => setShowPassword((visible) => !visible)}
                >
                  {showPassword ? <EyeOff /> : <Eye />}
                </Button>
              </div>
              {errors.password && (
                <p className="text-xs text-destructive">
                  {errors.password.message}
                </p>
              )}
            </div>

            {login.isError && (
              <p
                role="alert"
                className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive"
              >
                {getApiErrorMessage(login.error)}
              </p>
            )}

            <Button
              type="submit"
              size="lg"
              className="mt-1 h-11 w-full rounded-lg bg-primary text-sm font-semibold shadow-sm hover:bg-primary/90"
              disabled={login.isPending}
            >
              {login.isPending ? (
                <LoaderCircle className="animate-spin" />
              ) : (
                <ArrowRightToLine />
              )}
              {login.isPending ? "প্রবেশ করা হচ্ছে" : "লগইন করুন"}
            </Button>
          </form>
        </CardContent>

        <CardFooter className="flex-col gap-3 border-0 bg-transparent px-7 pb-7 pt-7 sm:px-10 sm:pb-9">
          <PwaInstallButton />
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-[11px] font-medium text-emerald-800">
            <ShieldCheck className="size-3.5" aria-hidden="true" />
            নিরাপদ প্রশাসনিক অ্যাক্সেস
          </div>
          <p className="text-[11px] text-muted-foreground">
            © ২০২৫ মাদরাসা তালীমুল ইসলাম
          </p>
        </CardFooter>
      </Card>
    </main>
  );
}
