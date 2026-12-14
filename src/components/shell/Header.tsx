"use client";

import Link from "next/link";
import { Settings } from "lucide-react";
import { useState } from "react";
import { LevelChip } from "@/components/gamify/LevelChip";
import { RollingNumber } from "@/components/ui/RollingNumber";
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
  // Glow once per increase while open; the first loaded value never glows.
  const [seen, setSeen] = useState<{ streak: number | null; glows: number }>({ streak: null, glows: 0 });
  const streak =
    statusMap && assignments && events
      ? computeStats({
          contentIds: new Set(getAllExpressions().map((e) => e.id)),
          statusMap,
          assignments,
          events,
          today,
        }).streak
      : null;
  if (streak !== null && streak !== seen.streak) {
    setSeen({
      streak,
      glows: seen.streak !== null && streak > seen.streak ? seen.glows + 1 : seen.glows,
    });
  }
  if (!streak) return null;
  return (
    <span
      data-testid="header-streak"
      aria-label={`Seri: ${streak} gün`}
      className="inline-flex min-h-11 items-center gap-1 text-body font-semibold text-ink"
    >
      <span key={seen.glows} className={seen.glows > 0 ? "streak-glow" : "inline-flex"}>
        <StreakFlame size={20} />
      </span>
      <RollingNumber value={streak} />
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
        <LevelChip />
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
