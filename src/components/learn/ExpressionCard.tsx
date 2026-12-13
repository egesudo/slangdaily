"use client";

import Link from "next/link";
import { ConversationExample } from "@/components/learn/ConversationExample";
import { FavoriteButton } from "@/components/learn/FavoriteButton";
import { StatusToggle } from "@/components/learn/StatusToggle";
import { CategoryChip } from "@/components/ui/CategoryChip";
import { WarningBadge } from "@/components/ui/WarningBadge";
import type { Expression } from "@/content/schema";

export function ExpressionCard({
  expression,
  index,
  total,
}: {
  expression: Expression;
  index: number;
  total: number;
}) {
  return (
    <article
      data-testid="card"
      aria-label={`İfade ${index + 1} / ${total}`}
      className="anim-card-enter flex flex-col gap-4 rounded-card border-2 border-ink bg-surface p-5 shadow-block"
    >
      <Link
        href={`/e/${expression.id}`}
        data-testid="card-link"
        className="flex flex-col gap-3"
      >
        <span className="flex flex-wrap items-center gap-2">
          <CategoryChip category={expression.category} />
          {expression.warnings.slice(0, 1).map((w) => (
            <WarningBadge key={w} warning={w} />
          ))}
        </span>
        <h2
          data-testid="card-term"
          className="font-heading text-display font-bold tracking-tight text-balance"
        >
          {expression.term}
        </h2>
        <p className="text-body-lg">{expression.meaningTr}</p>
        {expression.examples[0] && (
          <ConversationExample example={expression.examples[0]} animate />
        )}
      </Link>
      <div className="flex items-center justify-between gap-2">
        <StatusToggle expressionId={expression.id} />
        <FavoriteButton expressionId={expression.id} />
      </div>
    </article>
  );
}
