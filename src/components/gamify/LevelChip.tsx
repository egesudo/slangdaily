"use client";

import Link from "next/link";
import { LevelRing } from "./LevelRing";
import { useGamify } from "./hooks";

export function LevelChip() {
  const g = useGamify();
  if (!g) return null;
  const { level, title, into, need } = g.level;
  return (
    <Link
      href="/progress"
      data-testid="level-chip"
      aria-label={`Seviye ${level}, ${title}: ${into}/${need} XP`}
      className="press flex min-h-11 min-w-11 items-center justify-center rounded-full"
    >
      <span key={level} className="pop inline-flex">
        <LevelRing level={level} into={into} need={need} size={30} />
      </span>
    </Link>
  );
}
