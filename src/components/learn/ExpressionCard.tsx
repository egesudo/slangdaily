"use client";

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
  passive = false,
  animate = true,
}: {
  expression: Expression;
  index: number;
  total: number;
  /** Not the visible card in the carousel: omit test ids (each exists once). */
  passive?: boolean;
  animate?: boolean;
}) {
  return (
    <article
      data-testid={passive ? undefined : "card"}
      aria-label={`İfade ${index + 1} / ${total}`}
      className={`${animate ? "anim-card-fade " : ""}flex flex-col gap-4 rounded-card border-2 border-ink bg-surface p-5 shadow-block`}
    >
      <FlightLink
        href={`/e/${expression.id}`}
        data-testid={passive ? undefined : "card-link"}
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
          data-testid={passive ? undefined : "card-term"}
          className="font-heading text-display font-bold tracking-tight text-balance"
        >
          {expression.term}
        </h2>
        <p className="text-body-lg">{expression.meaningTr}</p>
        {expression.examples[0] && (
          <ConversationExample example={expression.examples[0]} animate />
        )}
      </FlightLink>
      <div className="flex items-center justify-between gap-2">
        <StatusToggle expressionId={expression.id} passive={passive} />
        <FavoriteButton expressionId={expression.id} passive={passive} />
      </div>
    </article>
  );
}
