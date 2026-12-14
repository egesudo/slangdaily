"use client";

import { Check } from "lucide-react";
import { fx } from "@/lib/fx";
import { useStatusMap } from "@/store/hooks";
import { useUserStore } from "@/store/provider";
import type { StatusState } from "@/store/db";

export function StatusToggle({
  expressionId,
  compact = false,
}: {
  expressionId: string;
  compact?: boolean;
}) {
  const store = useUserStore();
  const state = useStatusMap()?.get(expressionId);
  const size = compact ? "min-h-11 px-3 text-small" : "min-h-11 px-4 text-body";
  const base = `inline-flex items-center justify-center gap-1 rounded-button border-2 border-ink font-semibold transition-colors duration-(--dur-base) ${size}`;
  const set = (s: StatusState) => () => {
    if (s === "learned" && state !== "learned") fx("learned");
    void store.setStatus(expressionId, s);
  };
  return (
    <div className="flex gap-2" role="group" aria-label="Öğrenme durumu">
      <button
        type="button"
        data-testid="mark-learned"
        aria-pressed={state === "learned"}
        onClick={set("learned")}
        className={`${base} ${state === "learned" ? "bg-accent text-on-accent" : "bg-surface text-ink"}`}
      >
        {state === "learned" && (
          <Check size={20} aria-hidden="true" className="anim-check-pop" />
        )}
        Öğrendim
      </button>
      <button
        type="button"
        data-testid="mark-not-learned"
        aria-pressed={state === "not_learned"}
        onClick={set("not_learned")}
        className={`${base} ${state === "not_learned" ? "bg-ink text-bg" : "bg-surface text-ink"}`}
      >
        Henüz
      </button>
    </div>
  );
}
