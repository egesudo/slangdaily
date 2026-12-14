"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ConversationExample } from "@/components/learn/ConversationExample";
import { ExpressionRow } from "@/components/learn/ExpressionRow";
import { FavoriteButton } from "@/components/learn/FavoriteButton";
import { StatusToggle } from "@/components/learn/StatusToggle";
import { Sticker } from "@/components/decor/Sticker";
import { CategoryChip } from "@/components/ui/CategoryChip";
import { EmptyState } from "@/components/ui/EmptyState";
import { Chip } from "@/components/ui/Chip";
import { WarningBadge } from "@/components/ui/WarningBadge";
import { TONE_LABELS_TR, getExpression, getExpressions } from "@/content";
import { signalDetailReady } from "@/lib/titleFlight";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h2 className="font-heading text-h2 font-semibold">{title}</h2>
      {children}
    </section>
  );
}

export default function ExpressionDetailPage() {
  const { id } = useParams<{ id: string }>();
  const e = getExpression(id);
  useEffect(() => {
    signalDetailReady();
  }, [id]);

  if (!e) {
    return (
      <EmptyState
        illustration="search"
        title="Bu ifade bulunamadı"
        action={
          <Link href="/" className="inline-flex min-h-11 items-center font-semibold text-accent-text underline">
            Ana sayfaya dön
          </Link>
        }
      />
    );
  }

  const related = getExpressions(e.relatedIds);
  return (
    <article className="flex flex-col gap-6 pb-4">
      <header className="relative flex flex-col gap-3">
        <Sticker category={e.category} size={60} className="absolute -top-1 right-3" />
        <div className="flex flex-wrap items-center gap-2 pr-16">
          <CategoryChip category={e.category} />
          {e.register === "platform-specific" && <Chip>Platforma özgü</Chip>}
          {e.status === "declining" && <Chip>Eskiyor</Chip>}
          {e.status === "dated" && <Chip>Eski</Chip>}
        </div>
        <h1 className="vt-title font-heading text-display font-bold tracking-tight text-balance">
          {e.term}
        </h1>
        <p className="text-body-lg">{e.meaningTr}</p>
        <p className="text-body text-muted">{e.explanationEn}</p>
        <div className="flex items-center justify-between gap-2">
          <StatusToggle expressionId={e.id} />
          <FavoriteButton expressionId={e.id} />
        </div>
      </header>

      {(e.tones.length > 0 || e.warnings.length > 0) && (
        <div className="flex flex-wrap gap-2">
          {e.tones.map((t) => (
            <Chip key={t}>{TONE_LABELS_TR[t]}</Chip>
          ))}
          {e.warnings.map((w) => (
            <WarningBadge key={w} warning={w} />
          ))}
          {e.regions?.map((r) => <Chip key={r}>{r}</Chip>)}
        </div>
      )}

      <Section title="Ne zaman kullanılır">
        <p>{e.usageContext}</p>
      </Section>
      {e.avoidWhen && (
        <Section title="Ne zaman kullanılmaz">
          <p>{e.avoidWhen}</p>
        </Section>
      )}

      {e.examples.length > 0 && (
        <Section title="Örnek konuşmalar">
          <div className="flex flex-col gap-4">
            {e.examples.map((ex, i) => (
              <ConversationExample key={i} example={ex} />
            ))}
          </div>
        </Section>
      )}

      {related.length > 0 && (
        <Section title="İlgili ifadeler">
          <div className="flex flex-col gap-2">
            {related.map((r) => (
              <ExpressionRow key={r.id} expression={r} />
            ))}
          </div>
        </Section>
      )}

      <Link
        href={`/practice?mode=expression&id=${e.id}`}
        className="inline-flex min-h-11 items-center justify-center rounded-button border-2 border-ink bg-accent px-4 font-semibold text-on-accent shadow-block block-press"
      >
        Bununla pratik yap
      </Link>
    </article>
  );
}
