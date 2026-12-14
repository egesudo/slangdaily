"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";
import { CATEGORY_BG, CategoryBadge } from "@/components/ui/CategoryChip";
import { CATEGORIES, CATEGORY_LABELS_TR, type Category } from "@/content";

/** Horizontal category chips: colour badge + label + count, ✓ when selected, edge fades while chips are hidden. */
export function CategoryFilter({
  selected,
  counts,
  onToggle,
}: {
  selected: Category | undefined;
  counts: Record<Category, number>;
  onToggle: (c: Category) => void;
}) {
  const scroller = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: false, end: false });

  const measure = useCallback(() => {
    const el = scroller.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setEdges({ start: el.scrollLeft > 4, end: el.scrollLeft < max - 4 });
  }, []);

  useEffect(() => {
    measure();
    const el = scroller.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [measure]);

  // Opened with a category already selected (deep link, back): bring its chip into view once.
  const initial = useRef(selected);
  useEffect(() => {
    if (!initial.current) return;
    const chip = scroller.current?.querySelector<HTMLElement>(`[data-testid="cat-${initial.current}"]`);
    chip?.scrollIntoView?.({ inline: "center", block: "nearest" });
    measure();
  }, [measure]);

  return (
    <div className="relative -mx-4">
      <div ref={scroller} onScroll={measure} className="flex gap-2 overflow-x-auto px-4 pb-1">
        {CATEGORIES.map((c) => {
          const on = selected === c;
          return (
            <button
              key={c}
              type="button"
              data-testid={`cat-${c}`}
              aria-pressed={on}
              aria-label={`${CATEGORY_LABELS_TR[c]}, ${counts[c]} ifade`}
              onClick={() => onToggle(c)}
              className={`press inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full pr-4 pl-2.5 text-small font-semibold transition-colors ${
                on ? `border-2 border-ink text-cat-ink ${CATEGORY_BG[c]}` : "border border-border bg-surface text-ink"
              }`}
            >
              {on ? (
                <span
                  data-testid="cat-check"
                  aria-hidden="true"
                  className="anim-check-pop inline-flex size-[22px] shrink-0 items-center justify-center rounded-full bg-cat-ink text-white"
                >
                  <Check size={14} strokeWidth={3} />
                </span>
              ) : (
                <CategoryBadge category={c} size={22} />
              )}
              <span>{CATEGORY_LABELS_TR[c]}</span>
              <span
                data-testid={`cat-count-${c}`}
                aria-hidden="true"
                className={`tabular-nums font-medium ${on ? "text-cat-ink/70" : "text-muted"}`}
              >
                {counts[c]}
              </span>
            </button>
          );
        })}
      </div>
      <span
        data-testid="chip-fade-start"
        aria-hidden="true"
        hidden={!edges.start}
        className="pointer-events-none absolute inset-y-0 left-0 w-8 bg-gradient-to-r from-bg to-transparent"
      />
      <span
        data-testid="chip-fade-end"
        aria-hidden="true"
        hidden={!edges.end}
        className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-bg to-transparent"
      />
    </div>
  );
}
