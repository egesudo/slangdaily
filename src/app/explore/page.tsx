"use client";

import { Suspense, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { CategoryIcon } from "@/components/icons/CategoryIcon";
import { ExpressionRow } from "@/components/learn/ExpressionRow";
import { CATEGORY_BG } from "@/components/ui/CategoryChip";
import { EmptyState } from "@/components/ui/EmptyState";
import { SkeletonRows } from "@/components/ui/Skeleton";
import { StaggerList } from "@/components/ui/StaggerList";
import { Segmented } from "@/components/ui/Segmented";
import { CATEGORIES, CATEGORY_LABELS_TR, getAllExpressions, type Category } from "@/content";
import { searchExpressions, type StatusFilter } from "@/lib/search";
import { useToday } from "@/lib/useToday";
import { deriveVocabLists } from "@/lib/vocab";
import { useAssignments, useFavorites, useStatusMap } from "@/store/hooks";

const STATUSES: StatusFilter[] = ["all", "learned", "not_learned", "favorites"];
const STATUS_OPTIONS = [
  { value: "all" as const, label: "Hepsi", testId: "seg-all" },
  { value: "learned" as const, label: "Öğrendim", testId: "seg-learned" },
  { value: "not_learned" as const, label: "Öğrenmedim", testId: "seg-not-learned" },
  { value: "favorites" as const, label: "Favoriler", testId: "seg-favorites" },
];

function Explore() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const today = useToday();
  const statusMap = useStatusMap();
  const favorites = useFavorites();
  const assignments = useAssignments();

  const q = params.get("q") ?? "";
  // Local copy keeps typing responsive while the URL update is in flight.
  const [text, setText] = useState(q);
  const catParam = params.get("cat");
  const category = CATEGORIES.find((c) => c === catParam);
  const statusParam = params.get("status") as StatusFilter | null;
  const status = STATUSES.find((s) => s === statusParam) ?? "all";

  const all = useMemo(() => getAllExpressions(), []);
  const results = useMemo(() => {
    if (!statusMap || !favorites || !assignments) return undefined;
    const lists = deriveVocabLists({
      contentIds: new Set(all.map((e) => e.id)),
      statusMap,
      assignments,
      today,
    });
    return searchExpressions(
      all,
      q,
      { category, status },
      {
        learned: new Set(lists.learned),
        notLearned: new Set(lists.notLearned),
        favorites,
      },
    );
  }, [all, statusMap, favorites, assignments, today, q, category, status]);

  const update = (changes: Record<string, string | undefined>) => {
    const next = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(changes)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  return (
    <section className="flex flex-col gap-4">
      <h1 className="font-heading text-h1 font-bold">Keşfet</h1>
      <label className="flex min-h-11 items-center gap-2 rounded-button border border-border bg-surface px-3">
        <Search size={20} aria-hidden="true" className="text-muted" />
        <span className="sr-only">Ara</span>
        <input
          data-testid="search"
          type="search"
          inputMode="search"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            update({ q: e.target.value });
          }}
          placeholder="İfade, anlam veya kelime ara"
          className="min-h-11 min-w-0 flex-1 bg-transparent text-body outline-none"
        />
      </label>
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
        {CATEGORIES.map((c: Category) => (
          <button
            key={c}
            type="button"
            data-testid={`cat-${c}`}
            aria-pressed={category === c}
            onClick={() => update({ cat: category === c ? undefined : c })}
            className={`press inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border px-4 text-small font-semibold ${
              category === c
                ? `border-ink text-cat-ink ${CATEGORY_BG[c]}`
                : "border-border bg-surface text-ink"
            }`}
          >
            <CategoryIcon category={c} size={16} className="shrink-0" />
            {CATEGORY_LABELS_TR[c]}
          </button>
        ))}
      </div>
      <Segmented
        label="Durum filtresi"
        options={STATUS_OPTIONS}
        value={status}
        onChange={(v) => update({ status: v === "all" ? undefined : v })}
      />
      {!results && <SkeletonRows />}
      {results && (
        <>
          <p data-testid="result-count" className="text-small text-muted">
            {results.length} sonuç
          </p>
          {results.length === 0 ? (
            <EmptyState
              illustration="search"
              title="Sonuç yok"
              body="Aramayı ya da filtreleri değiştirmeyi dene."
            />
          ) : (
            <StaggerList className="flex flex-col gap-2">
              {results.map((e) => (
                <ExpressionRow key={e.id} expression={e} />
              ))}
            </StaggerList>
          )}
        </>
      )}
    </section>
  );
}

export default function ExplorePage() {
  return (
    <Suspense fallback={<SkeletonRows />}>
      <Explore />
    </Suspense>
  );
}
