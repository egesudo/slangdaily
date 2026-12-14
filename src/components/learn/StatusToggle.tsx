"use client";

import { Check } from "lucide-react";
import { useStatusMap } from "@/store/hooks";
import { useUserStore } from "@/store/provider";
import type { StatusState } from "@/store/db";

export function StatusToggle({
  expressionId,
  compact = false,
  passive = false,
}: {
  expressionId: string;
  compact?: boolean;
  /** Off-screen carousel copy: no test ids, so each id exists once on the page. */
  passive?: boolean;
}) {
  const store = useUserStore();
  const state = useStatusMap()?.get(expressionId);
  const size = compact ? "min-h-11 px-3 text-small" : "min-h-11 px-4 text-body";
  const base = `inline-flex items-center justify-center gap-1 rounded-button border-2 border-ink font-semibold transition-colors duration-(--dur-base) ${size}`;
  const set = (s: StatusState) => () => void store.setStatus(expressionId, s);
  return (
    <div className="flex gap-2" role="group" aria-label="Öğrenme durumu">
      <button
        type="button"
        data-testid={passive ? undefined : "mark-learned"}
        aria-pressed={state === "learned"}
        onClick={set("learned")}
        className={`${base} ${state === "learned" ? "bg-accent text-on-accent" : "bg-surface text-ink"}`}
      >
        {state === "learned" && (
          <Check size={18} aria-hidden="true" className="anim-check-pop" />
        )}
        Öğrendim
      </button>
      <button
        type="button"
        data-testid={passive ? undefined : "mark-not-learned"}
        aria-pressed={state === "not_learned"}
        onClick={set("not_learned")}
        className={`${base} ${state === "not_learned" ? "bg-ink text-bg" : "bg-surface text-ink"}`}
      >
        Henüz
      </button>
    </div>
  );
}
