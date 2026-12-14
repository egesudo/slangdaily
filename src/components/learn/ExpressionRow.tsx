"use client";

import { Check } from "lucide-react";
import { FlightLink } from "@/components/learn/FlightLink";
import { CategoryBadge } from "@/components/ui/CategoryChip";
import { Chip } from "@/components/ui/Chip";
import { CATEGORY_LABELS_TR, type Expression } from "@/content/schema";
import { useStatusMap } from "@/store/hooks";

export function ExpressionRow({ expression }: { expression: Expression }) {
  const learned = useStatusMap()?.get(expression.id) === "learned";
  return (
    <FlightLink
      href={`/e/${expression.id}`}
      data-testid={`row-${expression.id}`}
      className="flex min-h-11 items-center gap-3 rounded-card border border-border bg-surface px-3 py-3"
    >
      <CategoryBadge category={expression.category} />
      <span className="sr-only">{CATEGORY_LABELS_TR[expression.category]}: </span>
      <span className="min-w-0 flex-1">
        <span data-flight-term="" className="block font-heading text-body-lg font-semibold">{expression.term}</span>
        <span className="block text-small text-muted">{expression.meaningTr}</span>
        {(expression.register === "platform-specific" || expression.status !== "current") && (
          <span className="mt-1 flex flex-wrap gap-1">
            {expression.register === "platform-specific" && <Chip>Platforma özgü</Chip>}
            {expression.status === "declining" && <Chip>Eskiyor</Chip>}
            {expression.status === "dated" && <Chip>Eski</Chip>}
          </span>
        )}
      </span>
      {learned && (
        <span className="inline-flex shrink-0 items-center gap-1 text-small font-medium text-accent-text">
          <Check size={16} aria-hidden="true" />
          <span className="sr-only">Öğrenildi</span>
        </span>
      )}
    </FlightLink>
  );
}
