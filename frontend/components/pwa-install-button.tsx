"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

type InstallHelp = "ios" | "safari" | "browser";

const subscribeToInstalledState = (onChange: () => void) => {
  if (typeof window === "undefined") return () => {};

  const displayMode = window.matchMedia("(display-mode: standalone)");
  displayMode.addEventListener("change", onChange);
  window.addEventListener("appinstalled", onChange);

  return () => {
    displayMode.removeEventListener("change", onChange);
    window.removeEventListener("appinstalled", onChange);
  };
};

const getInstalledState = () =>
  typeof window !== "undefined" &&
  (window.matchMedia("(display-mode: standalone)").matches ||
    ("standalone" in navigator &&
      (navigator as Navigator & { standalone?: boolean }).standalone === true));

const detectInstallHelp = (): InstallHelp => {
  const userAgent = navigator.userAgent;
  const isIOS =
    /iPhone|iPad|iPod/i.test(userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const isSafari =
    /Safari/i.test(userAgent) &&
    !/Chrome|Chromium|CriOS|Edg|OPR/i.test(userAgent);

  return isIOS ? "ios" : isSafari ? "safari" : "browser";
};

export function PwaInstallButton({ compact = false }: { compact?: boolean }) {
  const installed = useSyncExternalStore(
    subscribeToInstalledState,
    getInstalledState,
    () => false,
  );
  const [installationAccepted, setInstallationAccepted] = useState(false);
  const [installPrompt, setInstallPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [installHelp, setInstallHelp] = useState<InstallHelp>("browser");
  const [helpOpen, setHelpOpen] = useState(false);
  const [installError, setInstallError] = useState("");

  useEffect(() => {
    const onBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as BeforeInstallPromptEvent);
    };
    const onAppInstalled = () => setInstallPrompt(null);

    window.addEventListener("beforeinstallprompt", onBeforeInstallPrompt);
    window.addEventListener("appinstalled", onAppInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstallPrompt);
      window.removeEventListener("appinstalled", onAppInstalled);
    };
  }, []);

  const handleInstall = async () => {
    if (!installPrompt) {
      setInstallHelp(detectInstallHelp());
      setInstallError("");
      setHelpOpen(true);
      return;
    }

    try {
      await installPrompt.prompt();
      const { outcome } = await installPrompt.userChoice;
      setInstallPrompt(null);
      if (outcome === "accepted") setInstallationAccepted(true);
    } catch {
      setInstallHelp(detectInstallHelp());
      setInstallError(
        "এই ব্রাউজারে সরাসরি ইনস্টল করা যায়নি। ব্রাউজারের মেনু থেকে ইনস্টল করার চেষ্টা করুন।",
      );
      setInstallPrompt(null);
      setHelpOpen(true);
    }
  };

  if (installed || installationAccepted) return null;

  return (
    <>
      <Button
        type="button"
        variant={compact ? "ghost" : "outline"}
        size={compact ? "icon" : "sm"}
        aria-label="অ্যাপ ইনস্টল করুন"
        title="অ্যাপ ইনস্টল করুন"
        onClick={handleInstall}
      >
        <Download aria-hidden="true" />
        {!compact && <span>অ্যাপ ইনস্টল</span>}
      </Button>
      <Dialog open={helpOpen} onOpenChange={setHelpOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>অ্যাপ ইনস্টল করুন</DialogTitle>
            <DialogDescription>
              {installHelp === "ios"
                ? "Safari-তে Share আইকনে চাপুন, তারপর “Add to Home Screen” নির্বাচন করুন।"
                : installHelp === "safari"
                  ? "Safari-র File মেনু থেকে “Add to Dock” নির্বাচন করুন।"
                  : "ব্রাউজারের মেনু খুলে “Install app” বা “Add to Home Screen” নির্বাচন করুন।"}
            </DialogDescription>
          </DialogHeader>
          {installError && (
            <p role="alert" className="text-sm text-destructive">
              {installError}
            </p>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
