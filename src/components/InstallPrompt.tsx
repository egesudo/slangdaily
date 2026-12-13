"use client";

import { useEffect, useState } from "react";
import { Download, X } from "lucide-react";
import { isIOS, shouldShowInstallPrompt } from "@/lib/install";
import { requestPersistentStorage } from "@/lib/persist";
import { useStatusMap } from "@/store/hooks";
import { useUserStore } from "@/store/provider";

interface InstallEvent extends Event {
  prompt(): Promise<void>;
}

export function InstallPrompt() {
  const store = useUserStore();
  const statusMap = useStatusMap();
  const [dismissed, setDismissed] = useState<boolean | undefined>();
  const [standalone, setStandalone] = useState(true);
  const [ios, setIos] = useState(false);
  const [deferred, setDeferred] = useState<InstallEvent | null>(null);

  const learnedCount = statusMap
    ? [...statusMap.values()].filter((s) => s === "learned").length
    : 0;

  useEffect(() => {
    void store.getSetting<boolean>("installDismissed").then((v) => setDismissed(Boolean(v)));
    void Promise.resolve().then(() => {
      setStandalone(
        window.matchMedia("(display-mode: standalone)").matches ||
          (navigator as Navigator & { standalone?: boolean }).standalone === true,
      );
      setIos(isIOS(navigator.userAgent));
    });
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setDeferred(e as InstallEvent);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, [store]);

  // Ask for persistent storage once, after the user has data worth keeping.
  useEffect(() => {
    if (learnedCount < 1) return;
    void (async () => {
      if (await store.getSetting<boolean>("persistRequested")) return;
      await store.setSetting("persistRequested", true);
      await requestPersistentStorage();
    })();
  }, [learnedCount, store]);

  const canInstall = ios || deferred !== null;
  if (
    dismissed === undefined ||
    !canInstall ||
    !shouldShowInstallPrompt({ learnedCount, dismissed, standalone })
  ) {
    return null;
  }

  async function dismiss() {
    setDismissed(true);
    await store.setSetting("installDismissed", true);
  }

  async function install() {
    if (!deferred) return;
    await deferred.prompt();
    await dismiss();
  }

  return (
    <div
      data-testid="install-prompt"
      role="dialog"
      aria-label="Uygulamayı yükle"
      className="fixed inset-x-0 bottom-[calc(var(--tabbar-h)+env(safe-area-inset-bottom)+8px)] z-30 mx-auto w-full max-w-[560px] px-4"
    >
      <div className="flex items-start gap-3 rounded-card border border-border bg-surface p-4">
        <Download size={20} aria-hidden="true" className="mt-0.5 shrink-0 text-accent-text" />
        <div className="flex-1">
          <p className="font-semibold">SlangDaily&apos;yi ana ekrana ekle</p>
          {ios ? (
            <p className="text-small text-muted">Paylaş simgesine dokun → Ana Ekrana Ekle</p>
          ) : (
            <button
              type="button"
              onClick={() => void install()}
              className="mt-1 min-h-11 text-small font-semibold text-accent-text underline"
            >
              Yükle
            </button>
          )}
        </div>
        <button
          type="button"
          aria-label="Kapat"
          data-testid="install-dismiss"
          onClick={() => void dismiss()}
          className="flex size-11 shrink-0 items-center justify-center rounded-button text-ink"
        >
          <X size={20} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
