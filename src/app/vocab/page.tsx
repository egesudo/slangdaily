"use client";

import { useState } from "react";
import { ExpressionRow } from "@/components/learn/ExpressionRow";
import { FavoriteButton } from "@/components/learn/FavoriteButton";
import { StatusToggle } from "@/components/learn/StatusToggle";
import { useShowMascot } from "@/components/mascot/hooks";
import { EmptyState } from "@/components/ui/EmptyState";
import { SkeletonRows } from "@/components/ui/Skeleton";
import { StaggerList } from "@/components/ui/StaggerList";
import { Segmented } from "@/components/ui/Segmented";
import { getAllExpressions, getExpressions } from "@/content";
import { useToday } from "@/lib/useToday";
import { deriveVocabLists } from "@/lib/vocab";
import { useAssignments, useFavorites, useStatusMap } from "@/store/hooks";

type Tab = "learned" | "not_learned" | "favorites";

const EMPTY: Record<Tab, { title: string; body: string }> = {
  learned: { title: "Burası henüz boş", body: "Henüz öğrendiğin ifade yok. Bugün'den başla." },
  not_learned: {
    title: "Atladığın ifade yok",
    body: "Burada 'Henüz' dediğin ve geçmiş günlerde atladığın ifadeler görünür.",
  },
  favorites: { title: "Favorin yok", body: "Kalp simgesine dokunarak favori ekleyebilirsin." },
};

export default function VocabPage() {
  const today = useToday();
  const statusMap = useStatusMap();
  const showMascot = useShowMascot();
  const favorites = useFavorites();
  const assignments = useAssignments();
  const [tab, setTab] = useState<Tab>("learned");
  const [staggered, setStaggered] = useState(false);

  if (!statusMap || !favorites || !assignments) return <SkeletonRows />;

  const all = getAllExpressions();
  const lists = deriveVocabLists({
    contentIds: new Set(all.map((e) => e.id)),
    statusMap,
    assignments,
    today,
  });
  const ids: Record<Tab, string[]> = {
    learned: lists.learned,
    not_learned: lists.notLearned,
    favorites: all.filter((e) => favorites.has(e.id)).map((e) => e.id),
  };
  const options = [
    { value: "learned" as const, label: "Öğrendim", count: ids.learned.length, testId: "seg-learned" },
    { value: "not_learned" as const, label: "Öğrenmedim", count: ids.not_learned.length, testId: "seg-not-learned" },
    { value: "favorites" as const, label: "Favoriler", count: ids.favorites.length, testId: "seg-favorites" },
  ];
  const items = getExpressions(ids[tab]);

  return (
    <section className="flex flex-col gap-4">
      <h1 className="font-heading text-h1 font-bold">Kelimelerim</h1>
      <Segmented label="Liste" options={options} value={tab} onChange={setTab} />
      {items.length === 0 ? (
        <EmptyState illustration="vocab" mascot={showMascot === true} title={EMPTY[tab].title} body={EMPTY[tab].body} />
      ) : (
        <StaggerList played={staggered} setPlayed={setStaggered} as="ul" className="flex flex-col gap-3">
          {items.map((e) => (
            <li key={e.id} className="flex flex-col gap-2">
              <ExpressionRow expression={e} />
              <div className="flex items-center justify-between gap-2">
                <StatusToggle expressionId={e.id} compact />
                <FavoriteButton expressionId={e.id} />
              </div>
            </li>
          ))}
        </StaggerList>
      )}
    </section>
  );
}
