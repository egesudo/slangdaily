"use client";

import Link from "next/link";
import { ExpressionRow } from "@/components/learn/ExpressionRow";
import { SkeletonRows } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { getExpressions } from "@/content";
import { useToday } from "@/lib/useToday";
import { useAssignments } from "@/store/hooks";

function formatDay(key: string): string {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("tr-TR", {
    day: "numeric",
    month: "long",
    weekday: "long",
  });
}

export default function HistoryPage() {
  const today = useToday();
  const assignments = useAssignments();
  if (!assignments) return <SkeletonRows count={4} />;
  const past = assignments.filter((a) => a.date < today);

  return (
    <section className="flex flex-col gap-6">
      <h1 className="font-heading text-h1 font-bold">Önceki günler</h1>
      {past.length === 0 ? (
        <EmptyState
          illustration="history"
          title="Henüz geçmiş gün yok"
          body="Önceki günlerin ifadeleri burada listelenir."
        />
      ) : (
        past.map((a) => (
          <div key={a.date} data-testid={`history-${a.date}`} className="flex flex-col gap-2">
            <h2 className="text-micro font-semibold uppercase tracking-[0.04em] text-muted">
              {formatDay(a.date)}
            </h2>
            {getExpressions(a.expressionIds).map((e) => (
              <ExpressionRow key={e.id} expression={e} />
            ))}
          </div>
        ))
      )}
      <Link href="/" className="inline-flex min-h-11 items-center font-semibold text-accent-text underline">
        Bugün&apos;e dön
      </Link>
    </section>
  );
}
