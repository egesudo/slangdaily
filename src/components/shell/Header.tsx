"use client";

import Link from "next/link";
import { Settings } from "lucide-react";
import { LogoMark, StreakFlame } from "@/components/icons/BrandIcons";
import { getAllExpressions } from "@/content";
import { computeStats } from "@/lib/stats";
import { useToday } from "@/lib/useToday";
import { useAssignments, useEvents, useStatusMap } from "@/store/hooks";

function Streak() {
  const today = useToday();
  const statusMap = useStatusMap();
  const assignments = useAssignments();
  const events = useEvents();
  if (!statusMap || !assignments || !events) return null;
  const { streak } = computeStats({
    contentIds: new Set(getAllExpressions().map((e) => e.id)),
    statusMap,
    assignments,
    events,
    today,
  });
  if (streak === 0) return null;
  return (
    <span
      data-testid="header-streak"
      aria-label={`Seri: ${streak} gün`}
      className="inline-flex min-h-11 items-center gap-1 text-body font-semibold text-ink"
    >
      <StreakFlame size={20} />
      {streak}
    </span>
  );
}

export function Header() {
  return (
    <header className="flex items-center justify-between py-3">
      <Link
        href="/"
        className="flex min-h-11 items-center font-heading text-h2 font-bold tracking-tight text-ink"
      >
        <LogoMark size={28} />
        <span className="ml-2">SlangDaily</span>
      </Link>
      <div className="flex items-center gap-1">
        <Streak />
        <Link
          href="/settings"
          aria-label="Ayarlar"
          className="flex size-11 items-center justify-center rounded-button text-ink"
        >
          <Settings size={20} aria-hidden="true" />
        </Link>
      </div>
    </header>
  );
}
