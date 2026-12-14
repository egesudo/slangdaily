"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { localDateKey } from "@/lib/dates";
import { applyTheme, THEME_STORAGE_KEY, type ThemePref } from "@/lib/theme";
import { parseBackup, serializeBackup } from "@/store/backup";
import { useUserStore } from "@/store/provider";

const THEMES: { pref: ThemePref; label: string }[] = [
  { pref: "system", label: "Sistem" },
  { pref: "light", label: "Açık" },
  { pref: "dark", label: "Koyu" },
];

function readThemePref(): ThemePref {
  try {
    const v = localStorage.getItem(THEME_STORAGE_KEY);
    return v === "light" || v === "dark" ? v : "system";
  } catch {
    return "system";
  }
}

export default function Page() {
  const store = useUserStore();
  const [theme, setTheme] = useState<ThemePref>("system");
  const [autoAdvance, setAutoAdvance] = useState(true);
  const [showMascot, setShowMascot] = useState(true);
  const [haptics, setHaptics] = useState(true);
  const [sound, setSound] = useState(false);
  const [code, setCode] = useState("");
  const [codeSaved, setCodeSaved] = useState(false);
  const [busy, setBusy] = useState<"save" | "download" | "upload" | null>(null);
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Read after mount (the page is prerendered, localStorage is client-only).
    void Promise.resolve().then(() => setTheme(readThemePref()));
    void store.getSetting<boolean>("autoAdvance").then((v) => setAutoAdvance(v !== false));
    void store.getSetting<boolean>("showMascot").then((v) => setShowMascot(v !== false));
    void store.getSetting<boolean>("haptics").then((v) => setHaptics(v !== false));
    void store.getSetting<boolean>("sound").then((v) => setSound(v === true));
    void store.getSetting<string>("inviteCode").then((v) => setCode(v ?? ""));
  }, [store]);

  function chooseTheme(pref: ThemePref) {
    applyTheme(pref);
    setTheme(pref);
  }

  // Runs one async action with a spinner on its button; ignores taps while one is running.
  async function withBusy(key: "save" | "download" | "upload", fn: () => Promise<void>) {
    if (busy) return;
    setBusy(key);
    try {
      await fn();
    } finally {
      setBusy(null);
    }
  }

  function choosePref(key: "haptics" | "sound", on: boolean) {
    (key === "haptics" ? setHaptics : setSound)(on);
    void store.setSetting(key, on);
  }

  function chooseShowMascot(on: boolean) {
    setShowMascot(on);
    void store.setSetting("showMascot", on);
  }

  function chooseAutoAdvance(on: boolean) {
    setAutoAdvance(on);
    void store.setSetting("autoAdvance", on);
  }

  async function saveCode() {
    await store.setSetting("inviteCode", code.trim());
    setCodeSaved(true);
  }

  async function download() {
    const now = new Date();
    const text = serializeBackup(await store.exportAll(), now);
    const url = URL.createObjectURL(new Blob([text], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `slangdaily-yedek-${localDateKey(now)}.json`;
    document.body.append(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setMessage({ kind: "ok", text: "Yedek indirildi." });
  }

  async function upload(file: File) {
    const result = parseBackup(await file.text());
    if (!result.ok) {
      setMessage({ kind: "error", text: result.errorTr });
      return;
    }
    if (!window.confirm("Mevcut verilerin bu yedekle değiştirilecek. Devam edilsin mi?")) return;
    await store.replaceAll(result.data);
    setMessage({ kind: "ok", text: "Yedek yüklendi." });
  }

  async function reset() {
    if (!window.confirm("Tüm verilerin silinecek. Bu işlem geri alınamaz. Devam edilsin mi?")) return;
    await store.clearAll();
    setMessage({ kind: "ok", text: "Tüm veriler sıfırlandı." });
  }

  return (
    <div className="flex flex-col gap-6 pb-4">
      <h1 className="font-heading text-h1 font-bold">Ayarlar</h1>

      <section className="flex flex-col gap-3" aria-labelledby="s-theme">
        <h2 id="s-theme" className="font-heading text-h2 font-semibold">
          Tema
        </h2>
        <div role="radiogroup" aria-labelledby="s-theme" className="grid grid-cols-3 gap-2">
          {THEMES.map(({ pref, label }) => (
            <button
              key={pref}
              type="button"
              role="radio"
              aria-checked={theme === pref}
              data-testid={`theme-${pref}`}
              onClick={() => chooseTheme(pref)}
              className={`min-h-11 rounded-button border px-3 font-semibold ${
                theme === pref
                  ? "border-2 border-ink bg-accent text-on-accent"
                  : "border-border bg-surface text-ink"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-3" aria-labelledby="s-cards">
        <h2 id="s-cards" className="font-heading text-h2 font-semibold">
          Kartlar
        </h2>
        <label className="flex min-h-11 cursor-pointer items-center justify-between gap-4 text-body font-medium">
          Öğrendim&apos;den sonra sonraki karta geç
          <input
            type="checkbox"
            role="switch"
            data-testid="auto-advance"
            checked={autoAdvance}
            onChange={(e) => chooseAutoAdvance(e.target.checked)}
            className="relative h-7 w-12 shrink-0 cursor-pointer appearance-none rounded-full border-2 border-ink bg-surface transition-colors duration-[var(--dur-fast)] checked:bg-accent after:absolute after:left-0.5 after:top-0.5 after:size-5 after:rounded-full after:bg-ink after:transition-transform after:duration-[var(--dur-base)] after:ease-[var(--ease-out)] after:content-[''] checked:after:translate-x-5"
          />
        </label>
        <label className="flex min-h-11 cursor-pointer items-center justify-between gap-4 text-body font-medium">
          Maskotu göster (Lemu)
          <input
            type="checkbox"
            role="switch"
            data-testid="show-mascot"
            checked={showMascot}
            onChange={(e) => chooseShowMascot(e.target.checked)}
            className="relative h-7 w-12 shrink-0 cursor-pointer appearance-none rounded-full border-2 border-ink bg-surface transition-colors duration-[var(--dur-fast)] checked:bg-accent after:absolute after:left-0.5 after:top-0.5 after:size-5 after:rounded-full after:bg-ink after:transition-transform after:duration-[var(--dur-base)] after:ease-[var(--ease-out)] after:content-[''] checked:after:translate-x-5"
          />
        </label>
        <label className="flex min-h-11 cursor-pointer items-center justify-between gap-4 text-body font-medium">
          Titreşim
          <input
            type="checkbox"
            role="switch"
            data-testid="haptics"
            checked={haptics}
            onChange={(e) => choosePref("haptics", e.target.checked)}
            className="relative h-7 w-12 shrink-0 cursor-pointer appearance-none rounded-full border-2 border-ink bg-surface transition-colors duration-[var(--dur-fast)] checked:bg-accent after:absolute after:left-0.5 after:top-0.5 after:size-5 after:rounded-full after:bg-ink after:transition-transform after:duration-[var(--dur-base)] after:ease-[var(--ease-out)] after:content-[''] checked:after:translate-x-5"
          />
        </label>
        <label className="flex min-h-11 cursor-pointer items-center justify-between gap-4 text-body font-medium">
          Ses efektleri
          <input
            type="checkbox"
            role="switch"
            data-testid="sound"
            checked={sound}
            onChange={(e) => choosePref("sound", e.target.checked)}
            className="relative h-7 w-12 shrink-0 cursor-pointer appearance-none rounded-full border-2 border-ink bg-surface transition-colors duration-[var(--dur-fast)] checked:bg-accent after:absolute after:left-0.5 after:top-0.5 after:size-5 after:rounded-full after:bg-ink after:transition-transform after:duration-[var(--dur-base)] after:ease-[var(--ease-out)] after:content-[''] checked:after:translate-x-5"
          />
        </label>
      </section>

      <section className="flex flex-col gap-3" aria-labelledby="s-code">
        <h2 id="s-code" className="font-heading text-h2 font-semibold">
          Davet kodu
        </h2>
        <label className="flex flex-col gap-1 text-small font-medium">
          Yapay zekâ pratiği için kodun
          <input
            data-testid="settings-invite"
            value={code}
            onChange={(e) => {
              setCode(e.target.value);
              setCodeSaved(false);
            }}
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            className="min-h-11 rounded-button border border-border bg-surface px-3 text-body"
          />
        </label>
        <Button data-testid="settings-invite-save" loading={busy === "save"} onClick={() => void withBusy("save", saveCode)}>
          {codeSaved ? "Kaydedildi" : "Kaydet"}
        </Button>
      </section>

      <section className="flex flex-col gap-3" aria-labelledby="s-data">
        <h2 id="s-data" className="font-heading text-h2 font-semibold">
          Veriler
        </h2>
        <p className="text-small text-muted">
          İlerlemen yalnızca bu cihazda tutulur. Yedek alarak başka cihaza taşıyabilirsin.
        </p>
        <Button data-testid="backup-download" loading={busy === "download"} onClick={() => void withBusy("download", download)}>
          Yedeği indir
        </Button>
        <Button data-testid="backup-upload" loading={busy === "upload"} onClick={() => fileRef.current?.click()}>
          Yedeği yükle
        </Button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          data-testid="backup-file"
          className="sr-only"
          tabIndex={-1}
          aria-label="Yedek dosyası seç"
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (file) void withBusy("upload", () => upload(file));
          }}
        />
        <div role="status" aria-live="polite" data-testid="settings-message">
          {message && (
            <p className={`text-small font-medium ${message.kind === "error" ? "text-danger" : "text-accent-text"}`}>
              {message.text}
            </p>
          )}
        </div>
        <button
          type="button"
          data-testid="reset-all"
          onClick={() => void reset()}
          className="min-h-11 rounded-button border border-danger px-4 font-semibold text-danger"
        >
          Tüm verileri sıfırla
        </button>
      </section>
    </div>
  );
}
