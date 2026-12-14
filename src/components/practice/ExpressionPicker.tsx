"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { CategoryBadge } from "@/components/ui/CategoryChip";
import { getAllExpressions, getExpressions } from "@/content";
import { searchExpressions } from "@/lib/search";
import { orderPickerCandidates } from "@/practice/targets";

export function ExpressionPicker({
  todayIds,
  notLearnedIds,
  onPick,
}: {
  todayIds: string[];
  notLearnedIds: string[];
  onPick: (id: string) => void;
}) {
  const [query, setQuery] = useState("");
  const all = useMemo(() => getAllExpressions(), []);
  const items = useMemo(() => {
    if (query.trim()) {
      const none = new Set<string>();
      return searchExpressions(all, query, { status: "all" }, {
        learned: none,
        notLearned: none,
        favorites: none,
      });
    }
    return getExpressions(
      orderPickerCandidates(todayIds, notLearnedIds, all.map((e) => e.id)),
    );
  }, [query, todayIds, notLearnedIds, all]);

  return (
    <div className="flex flex-col gap-3">
      <label className="relative block">
        <span className="sr-only">İfade ara</span>
        <Search
          size={20}
          aria-hidden="true"
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
        />
        <input
          data-testid="picker-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="İfade ara"
          className="min-h-11 w-full rounded-button border border-border bg-surface pl-10 pr-3 text-body"
        />
      </label>
      <ul className="flex flex-col gap-2">
        {items.map((e) => (
          <li key={e.id}>
            <button
              type="button"
              data-testid={`pick-${e.id}`}
              onClick={() => onPick(e.id)}
              className="flex min-h-11 w-full items-center gap-3 rounded-card border border-border bg-surface px-3 py-2 text-left"
            >
              <CategoryBadge category={e.category} />
              <span className="flex flex-col">
                <span className="font-heading text-body-lg font-semibold">{e.term}</span>
                <span className="text-small text-muted">{e.meaningTr}</span>
              </span>
            </button>
          </li>
        ))}
        {items.length === 0 && <li className="py-4 text-center text-muted">Sonuç yok.</li>}
      </ul>
    </div>
  );
}
