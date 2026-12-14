"use client";

import { Sticker } from "@/components/decor/Sticker";
import { ConversationExample } from "@/components/learn/ConversationExample";
import { FlightLink } from "@/components/learn/FlightLink";
import { FavoriteButton } from "@/components/learn/FavoriteButton";
import { StatusToggle } from "@/components/learn/StatusToggle";
import { CategoryChip } from "@/components/ui/CategoryChip";
import { WarningBadge } from "@/components/ui/WarningBadge";
import type { Expression } from "@/content/schema";

export function ExpressionCard({
  expression,
  index,
  total,
  animate = true,
  actions = true,
}: {
  expression: Expression;
  index: number;
  total: number;
  /** Not the visible card in the carousel: omit test ids (each exists once). */
  animate?: boolean;
  /** Show the learned/not-yet buttons (the swipe deck has its own). */
  actions?: boolean;
}) {
  return (
    <article
      data-testid="card"
      aria-label={`İfade ${index + 1} / ${total}`}
      className={`${animate ? "anim-card-fade " : ""}relative flex flex-col gap-4 rounded-card border-2 border-ink bg-surface p-5 shadow-block`}
    >
      <Sticker category={expression.category} size={52} className="absolute -top-3 right-3" />
      <FlightLink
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
          data-flight-term=""
          data-testid="card-term"
          className="font-heading text-display font-bold tracking-tight text-balance"
        >
          {expression.term}
        </h2>
        <p className="text-body-lg">{expression.meaningTr}</p>
        {expression.examples[0] && (
          <ConversationExample example={expression.examples[0]} animate />
        )}
      </FlightLink>
      <div className={`flex items-center gap-2 ${actions ? "justify-between" : "justify-end"}`}>
        {actions && <StatusToggle expressionId={expression.id} />}
        <FavoriteButton expressionId={expression.id} />
      </div>
    </article>
  );
}
