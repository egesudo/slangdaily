"use client";

import { Suspense, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { CategoryFilter } from "@/components/learn/CategoryFilter";
import { ExpressionRow } from "@/components/learn/ExpressionRow";
import { useShowMascot } from "@/components/mascot/hooks";
import { EmptyState } from "@/components/ui/EmptyState";
import { SkeletonRows } from "@/components/ui/Skeleton";
import { StaggerList } from "@/components/ui/StaggerList";
import { Segmented } from "@/components/ui/Segmented";
import { CATEGORIES, getAllExpressions, type Category } from "@/content";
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
  const showMascot = useShowMascot();
  const favorites = useFavorites();
  const assignments = useAssignments();

  const q = params.get("q") ?? "";
  // Local copy keeps typing responsive while the URL update is in flight.
  const [text, setText] = useState(q);
  const [staggered, setStaggered] = useState(false);
  const catParam = params.get("cat");
  const category = CATEGORIES.find((c) => c === catParam);
  const statusParam = params.get("status") as StatusFilter | null;
  const status = STATUSES.find((s) => s === statusParam) ?? "all";

  const all = useMemo(() => getAllExpressions(), []);
  const counts = useMemo(() => {
    const n = Object.fromEntries(CATEGORIES.map((c) => [c, 0])) as Record<Category, number>;
    for (const e of all) n[e.category] += 1;
    return n;
  }, [all]);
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
      <CategoryFilter
        selected={category}
        counts={counts}
        onToggle={(c) => update({ cat: category === c ? undefined : c })}
      />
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
              mascot={showMascot === true}
              title="Sonuç yok"
              body="Aramayı ya da filtreleri değiştirmeyi dene."
            />
          ) : (
            <StaggerList played={staggered} setPlayed={setStaggered} className="flex flex-col gap-2">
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
