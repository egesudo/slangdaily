"use client";

import { useEffect, useRef } from "react";
import { ExpressionCard } from "@/components/learn/ExpressionCard";
import type { Expression } from "@/content/schema";

const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Native scroll-snap carousel: the browser handles the finger, we only mirror the
 * scroll position into `index` and scroll when `index` is changed by buttons/keys.
 */
export function DailyCarousel({
  items,
  index,
  onIndexChange,
}: {
  items: Expression[];
  index: number;
  onIndexChange: (i: number) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  // Index we are programmatically scrolling to; scroll events are ignored until we arrive.
  const target = useRef<number | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    const el = ref.current;
    if (!el || !el.clientWidth) return;
    // Compare exact positions, not rounded ones: a smooth scroll still in flight toward another card
    // must be redirected, or it lands on the old target and the index bounces back.
    if (Math.abs(el.scrollLeft - index * el.clientWidth) < 2) return;
    target.current = index;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => (target.current = null), 900);
    el.scrollTo({ left: index * el.clientWidth, behavior: prefersReducedMotion() ? "instant" : "smooth" });
  }, [index]);

  useEffect(() => () => clearTimeout(timer.current), []);

  const onScroll = () => {
    const el = ref.current;
    if (!el || !el.clientWidth) return;
    if (target.current !== null) {
      if (Math.abs(el.scrollLeft - target.current * el.clientWidth) < 2) target.current = null;
      return;
    }
    const i = Math.max(0, Math.min(items.length - 1, Math.round(el.scrollLeft / el.clientWidth)));
    if (i !== index) onIndexChange(i);
  };

  return (
    <div
      ref={ref}
      data-testid="daily-carousel"
      role="region"
      aria-roledescription="carousel"
      aria-label="Günlük ifadeler"
      tabIndex={0}
      onScroll={onScroll}
      onTouchStart={() => (target.current = null)}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight" && index < items.length - 1) onIndexChange(index + 1);
        else if (e.key === "ArrowLeft" && index > 0) onIndexChange(index - 1);
        else return;
        e.preventDefault();
        // The slide holding focus is about to become inert: keep focus on the carousel.
        if (document.activeElement !== e.currentTarget) e.currentTarget.focus({ preventScroll: true });
      }}
      className="flex snap-x snap-mandatory items-start overflow-x-auto overscroll-x-contain pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      {items.map((e, i) => (
        <div
          key={e.id}
          data-slide={i}
          // Off-screen slides stay readable mid-swipe but are not focusable or announced twice.
          {...(i === index ? {} : { inert: true, "aria-hidden": true })}
          className="w-full shrink-0 snap-center snap-always pr-1.5 pb-1.5"
        >
          <ExpressionCard
            expression={e}
            index={i}
            total={items.length}
            passive={i !== index}
            animate={i === 0}
          />
        </div>
      ))}
    </div>
  );
}
