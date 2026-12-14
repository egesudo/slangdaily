"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { Trophy } from "lucide-react";
import { Burst } from "@/components/decor/Burst";
import { Lemu } from "@/components/mascot/Lemu";
import { useShowMascot } from "@/components/mascot/hooks";
import { BADGES, type Badge } from "@/lib/gamify";
import { fx } from "@/lib/fx";
import { BadgeMedal } from "./Badges";
import { useGamify } from "./hooks";

type Float = { id: number; amount: number };
type Toast = { id: number; kind: "level"; level: number; title: string } | { id: number; kind: "badge"; badge: Badge };

const FLOAT_MS = 1300;
const TOAST_MS = 3600;
let nextId = 1;
const noop = () => () => {};

/**
 * Session rewards: "+N XP" floaters and level-up / new-badge toasts. The first loaded values are
 * the baseline, so loading or reloading never fires anything; only increases while open do.
 */
export function GamifyToaster() {
  const g = useGamify();
  const showMascot = useShowMascot();
  const mounted = useSyncExternalStore(noop, () => true, () => false);
  const [base, setBase] = useState<{ xp: number; level: number; badges: string[] } | null>(null);
  const [floats, setFloats] = useState<Float[]>([]);
  const [toasts, setToasts] = useState<Toast[]>([]);

  if (g) {
    const cur = { xp: g.xp.total, level: g.level.level, badges: g.badges.map((b) => b.id) };
    if (!base || cur.xp !== base.xp || cur.level !== base.level || cur.badges.length !== base.badges.length) {
      if (base) {
        if (cur.xp > base.xp) setFloats((f) => [...f, { id: nextId++, amount: cur.xp - base.xp }]);
        const add: Toast[] = BADGES.filter((b) => cur.badges.includes(b.id) && !base.badges.includes(b.id)).map(
          (badge) => ({ id: nextId++, kind: "badge", badge }),
        );
        if (cur.level > base.level) add.push({ id: nextId++, kind: "level", level: cur.level, title: g.level.title });
        if (add.length) setToasts((t) => [...t, ...add].slice(-3));
      }
      setBase(cur);
    }
  }

  // Expire floaters and toasts; play feedback for each new toast.
  useEffect(() => {
    if (!floats.length) return;
    const t = setTimeout(() => setFloats((f) => f.slice(1)), FLOAT_MS);
    return () => clearTimeout(t);
  }, [floats]);
  const newest = toasts.at(-1);
  useEffect(() => {
    if (!newest) return;
    fx(newest.kind === "level" ? "levelup" : "badge");
  }, [newest]);
  useEffect(() => {
    if (!toasts.length) return;
    const t = setTimeout(() => setToasts((all) => all.slice(1)), TOAST_MS);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setToasts([]);
    document.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      document.removeEventListener("keydown", onKey);
    };
  }, [toasts]);

  if (!mounted) return null;
  return createPortal(
    <>
      <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-16 z-40 flex justify-center">
        {floats.map((f) => (
          <span
            key={f.id}
            data-testid="xp-float"
            className="xp-float absolute rounded-full border-2 border-ink bg-accent px-3 py-1 font-heading text-small font-bold text-on-accent shadow-block"
          >
            +{f.amount} XP
          </span>
        ))}
      </div>
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 top-3 z-50 flex flex-col items-center gap-2 px-4"
      >
        {toasts.map((t) => (
          <button
            key={t.id}
            type="button"
            data-testid="gamify-toast"
            onClick={() => setToasts((all) => all.filter((x) => x.id !== t.id))}
            className="toast-in pointer-events-auto flex w-full max-w-[360px] items-center gap-3 rounded-card border-2 border-ink bg-surface px-3 py-2 text-left shadow-block"
          >
            <span className="relative flex size-12 shrink-0 items-center justify-center">
              {t.kind === "level" ? (
                showMascot ? (
                  <Lemu mood="cheer" size={48} branch={false} />
                ) : (
                  <Trophy size={28} aria-hidden="true" />
                )
              ) : (
                <BadgeMedal badge={t.badge} earned size={44} />
              )}
              <Burst variant={t.kind === "level" ? "level" : "badge"} />
            </span>
            <span className="flex min-w-0 flex-col">
              <span className="font-heading text-body font-bold">
                {t.kind === "level" ? `Seviye ${t.level}!` : `Yeni rozet: ${t.badge.title}`}
              </span>
              <span className="text-small text-muted">
                {t.kind === "level" ? `Artık bir "${t.title}" oldun.` : t.badge.hint}
              </span>
            </span>
          </button>
        ))}
      </div>
    </>,
    document.body,
  );
}
