"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { CelebrationBadge, StreakFlame } from "@/components/icons/BrandIcons";
import { Lemu } from "@/components/mascot/Lemu";
import { Button } from "@/components/ui/Button";

// 12 pieces fanned around the badge; fixed values keep render pure and the burst tidy.
const COLORS = [
  "--cat-everyday",
  "--cat-genz",
  "--cat-internet",
  "--cat-dating",
  "--cat-friends",
  "--cat-reactions",
  "--cat-gaming",
  "--cat-sentences",
];
const PIECES = Array.from({ length: 12 }, (_, i) => {
  const angle = (i / 12) * Math.PI * 2 + (i % 2 ? 0.18 : 0);
  const dist = i % 3 === 0 ? 118 : i % 3 === 1 ? 92 : 136;
  return {
    dx: Math.round(Math.cos(angle) * dist),
    dy: Math.round(Math.sin(angle) * dist),
    rot: (i * 47) % 180,
    color: COLORS[i % COLORS.length],
    round: i % 3 === 0,
  };
});

export function Celebration({
  onClose,
  streak = 1,
  mascot = false,
}: {
  onClose: () => void;
  streak?: number;
  /** Lemu cheers in place of the badge. */
  mascot?: boolean;
}) {
  const button = useRef<HTMLButtonElement>(null);
  const close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  });

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    button.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close.current();
      // Single focusable control: keep focus inside the modal.
      else if (e.key === "Tab") {
        e.preventDefault();
        button.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      previous?.focus?.();
    };
  }, []);

  // Portal: independent of any ancestor transform/stacking context.
  return createPortal(
    <div
      data-testid="celebration"
      role="dialog"
      aria-modal="true"
      aria-labelledby="celebration-title"
      onClick={onClose}
      className="celebration-overlay fixed inset-0 z-50 flex items-center justify-center bg-bg/85 px-6 backdrop-blur-[2px]"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="celebration-panel relative flex w-full max-w-[320px] flex-col items-center gap-4 rounded-card border-2 border-ink bg-surface px-6 py-8 text-center shadow-block"
      >
        <div className="relative flex size-24 items-center justify-center text-ink">
          <div className="celebration-badge">
            {mascot ? <Lemu mood="cheer" size={112} /> : <CelebrationBadge size={96} />}
          </div>
          {PIECES.map((p, i) => (
            <span
              key={i}
              aria-hidden="true"
              className={`confetti absolute left-1/2 top-1/2 size-2 border border-ink ${p.round ? "rounded-full" : "rounded-[2px]"}`}
              style={
                {
                  background: `var(${p.color})`,
                  "--dx": `${p.dx}px`,
                  "--dy": `${p.dy}px`,
                  "--rot": `${p.rot}deg`,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
        <h2 id="celebration-title" className="font-heading text-h2 font-bold">
          Bugünkü hedef tamam!
        </h2>
        <p
          data-testid="celebration-streak"
          className="inline-flex items-center gap-1.5 text-body font-semibold"
        >
          <StreakFlame size={24} />
          {streak} günlük seri
        </p>
        <Button ref={button} variant="primary" onClick={onClose} className="w-full">
          Devam
        </Button>
      </div>
    </div>,
    document.body,
  );
}
