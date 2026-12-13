"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";

export function InviteCodeForm({
  message,
  onSave,
}: {
  message?: string;
  onSave: (code: string) => void | Promise<void>;
}) {
  const [code, setCode] = useState("");
  const [saving, setSaving] = useState(false);
  return (
    <form
      className="flex flex-col gap-3 rounded-card border border-border bg-surface p-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (!code.trim() || saving) return;
        setSaving(true);
        // onSave may be async; re-enable once it settles (a rejected code returns here).
        void Promise.resolve(onSave(code.trim())).finally(() => setSaving(false));
      }}
    >
      <h2 className="font-heading text-h2 font-semibold">Davet kodu</h2>
      <p className="text-muted">
        Yapay zekâ pratiği şimdilik davet koduyla açılıyor. Kodunu girerek başla.
      </p>
      {message && (
        <p role="alert" className="text-small font-medium text-danger">
          {message}
        </p>
      )}
      <label className="flex flex-col gap-1 text-small font-medium">
        Davet kodu
        <input
          data-testid="invite-input"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          className="min-h-11 rounded-button border border-border bg-bg px-3 text-body"
        />
      </label>
      <Button type="submit" variant="primary" data-testid="invite-save" loading={saving}>
        Kaydet
      </Button>
    </form>
  );
}
