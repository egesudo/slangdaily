"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { DailyCarousel } from "@/components/learn/DailyCarousel";
import { IconButton } from "@/components/ui/IconButton";
import { RollingNumber } from "@/components/ui/RollingNumber";
import { Skeleton } from "@/components/ui/Skeleton";
import { getExpressions } from "@/content";
import { useTodayAssignment } from "@/lib/useToday";
import { useStatusMap } from "@/store/hooks";

export default function TodayPage() {
  const assignment = useTodayAssignment();
  const statusMap = useStatusMap();
  const [pos, setPos] = useState({ date: "", index: 0 });

  const items = assignment ? getExpressions(assignment.ids) : [];
  const total = items.length;

  if (!assignment || !statusMap) return (
      <div aria-busy="true">
        <Skeleton className="h-[420px]" />
      </div>
    );

  if (total === 0) {
    return (
      <section data-testid="today-empty" className="flex flex-col items-start gap-4 py-8">
        <p className="font-heading text-h2 font-semibold">
          Tebrikler, kütüphanedeki her şeyi öğrendin!
        </p>
        <Link href="/explore" className="font-semibold text-accent-text underline">
          Keşfet&apos;e git
        </Link>
      </section>
    );
  }

  const learnedToday = items.filter((e) => statusMap.get(e.id) === "learned").length;
  const index = Math.min(pos.date === assignment.date ? pos.index : 0, total - 1);
  const go = (i: number) => setPos({ date: assignment.date, index: i });

  return (
    <section className="flex flex-col gap-4">
      <p data-testid="today-eyebrow" className="text-micro font-semibold uppercase tracking-[0.04em] text-muted">
        BUGÜN · <RollingNumber value={learnedToday} />/{total} öğrenildi
      </p>
      <DailyCarousel items={items} index={index} onIndexChange={go} />
      <div className="flex items-center justify-between">
        <IconButton
          aria-label="Önceki ifade"
          data-testid="prev-card"
          disabled={index === 0}
          onClick={() => go(index - 1)}
          className="disabled:opacity-30"
        >
          <ChevronLeft size={24} aria-hidden="true" />
        </IconButton>
        <div className="flex gap-2" aria-hidden="true">
          {items.map((e, i) => (
            <span
              key={e.id}
              data-testid={`dot-${i}`}
              data-active={i === index}
              className={`size-2.5 rounded-full border border-ink ${i === index ? "bg-ink" : "bg-transparent"}`}
            />
          ))}
        </div>
        <IconButton
          aria-label="Sonraki ifade"
          data-testid="next-card"
          disabled={index === total - 1}
          onClick={() => go(index + 1)}
          className="disabled:opacity-30"
        >
          <ChevronRight size={24} aria-hidden="true" />
        </IconButton>
      </div>
      <Link
        href="/today/history"
        className="inline-flex min-h-11 items-center font-semibold text-accent-text underline"
      >
        Önceki günler
      </Link>
    </section>
  );
}
