"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Zap } from "lucide-react";
import { useLiveQuery } from "dexie-react-hooks";
import { DailyCarousel } from "@/components/learn/DailyCarousel";
import { SwipeDeck } from "@/components/learn/SwipeDeck";
import { Segmented } from "@/components/ui/Segmented";
import { GoalRing } from "@/components/learn/GoalRing";
import { useGamify } from "@/components/gamify/hooks";
import { QuestCard } from "@/components/gamify/QuestCard";
import { useJustIncreased, useShowMascot } from "@/components/mascot/hooks";
import { MascotBubble } from "@/components/mascot/MascotBubble";
import { IconButton } from "@/components/ui/IconButton";
import { RollingNumber } from "@/components/ui/RollingNumber";
import { SkeletonBlock } from "@/components/ui/Skeleton";
import { getExpressions } from "@/content";
import { streakStatus } from "@/lib/stats";
import { useTodayAssignment } from "@/lib/useToday";
import { useEvents, useStatusMap } from "@/store/hooks";
import { useUserStore } from "@/store/provider";

export default function TodayPage() {
  const store = useUserStore();
  const assignment = useTodayAssignment();
  const statusMap = useStatusMap();
  const events = useEvents();
  const showMascot = useShowMascot();
  const gamify = useGamify();
  const [pos, setPos] = useState({ date: "", index: 0 });
  const view =
    useLiveQuery(async () => ((await store.getSetting<string>("todayView")) === "deck" ? "deck" : "list"), [store]) ??
    "list";
  const setView = (v: "list" | "deck") => void store.setSetting("todayView", v);

  const items = assignment ? getExpressions(assignment.ids) : [];
  const total = items.length;
  const index = total ? Math.min(assignment && pos.date === assignment.date ? pos.index : 0, total - 1) : 0;
  const go = (i: number) => assignment && setPos({ date: assignment.date, index: i });

  // Auto-advance: when the card on screen goes from not-learned to learned, move on after a beat
  // through the same `go` the Next button uses. Never on the last card, on un-mark, or when off.
  const latest = useRef({ items, index, statusMap, go });
  useEffect(() => {
    latest.current = { items, index, statusMap, go };
  });
  const prevLearned = useRef<Set<string> | null>(null);
  const mounted = useRef(true);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      clearTimeout(timer.current);
    };
  }, []);
  useEffect(() => {
    if (!statusMap) return;
    const learned = new Set<string>();
    statusMap.forEach((state, id) => state === "learned" && learned.add(id));
    const prev = prevLearned.current;
    prevLearned.current = learned;
    if (!prev) return; // first load: nothing was just learned
    const { items: list, index: at } = latest.current;
    const card = list[at];
    if (!card || at >= list.length - 1) return;
    if (!learned.has(card.id) || prev.has(card.id)) return;
    void store.getSetting<boolean>("autoAdvance").then((on) => {
      if (on === false || !mounted.current) return;
      clearTimeout(timer.current);
      timer.current = setTimeout(() => {
        const l = latest.current;
        if (l.items[l.index]?.id !== card.id || l.index >= l.items.length - 1) return;
        if (l.statusMap?.get(card.id) !== "learned") return;
        l.go(l.index + 1);
      }, 600);
    });
  }, [statusMap, store]);

  const learnedToday = statusMap ? items.filter((e) => statusMap.get(e.id) === "learned").length : undefined;
  const justLearned = useJustIncreased(learnedToday);

  if (!assignment || !statusMap || learnedToday === undefined) return <SkeletonBlock className="h-[420px]" />;

  if (total === 0) {
    return (
      <section data-testid="today-empty" className="flex flex-col items-start gap-4 py-8">
        <p className="font-heading text-h2 font-semibold">
          Tebrikler, kütüphanedeki her şeyi öğrendin!
        </p>
        <Link href="/explore" className="font-semibold text-accent-text underline">
          Keşfet&apos;e git
        </Link>
      </section>
    );
  }

  const streak = events && assignment ? streakStatus(events, assignment.date) : { streak: 0, atRisk: false };
  const card = items[index];

  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-center gap-2">
        <GoalRing done={learnedToday} total={total} />
        <p data-testid="today-eyebrow" className="text-micro font-semibold uppercase tracking-[0.04em] text-muted">
          BUGÜN · <RollingNumber value={learnedToday} />/{total} öğrenildi
        </p>
        <Link
          href="/quiz"
          data-testid="quiz-start"
          className="block-press ml-auto inline-flex min-h-11 items-center gap-1.5 rounded-full border-2 border-ink bg-accent px-3.5 text-small font-bold text-on-accent shadow-block"
        >
          <Zap size={16} aria-hidden="true" className="fill-current" />
          Hızlı Test
        </Link>
      </div>
      {showMascot && (
        <MascotBubble
          size={72}
          tint={card ? `var(--cat-${card.category})` : undefined}
          state={{
            context: "today",
            done: learnedToday,
            total,
            streak: streak.streak,
            streakAtRisk: streak.atRisk,
            justLearned,
          }}
        />
      )}
      <Segmented
        label="Görünüm"
        value={view}
        onChange={setView}
        options={[
          { value: "list", label: "Liste", testId: "view-list" },
          { value: "deck", label: "Deste", testId: "view-deck" },
        ]}
      />
      {view === "deck" ? (
        <SwipeDeck items={items} showMascot={showMascot === true} onExit={() => setView("list")} />
      ) : (
        <>
          <DailyCarousel items={items} index={index} onIndexChange={go} />
          <div className="flex items-center justify-between">
            <IconButton
              aria-label="Önceki ifade"
              data-testid="prev-card"
              disabled={index === 0}
              onClick={() => go(index - 1)}
              className="disabled:opacity-30"
            >
              <ChevronLeft size={20} aria-hidden="true" />
            </IconButton>
            <div className="flex gap-2" aria-hidden="true">
              {items.map((e, i) => (
                <span
                  key={e.id}
                  data-testid={`dot-${i}`}
                  data-active={i === index}
                  className={`size-2.5 rounded-full border border-ink ${i === index ? "bg-ink" : "bg-transparent"}`}
                />
              ))}
            </div>
            <IconButton
              aria-label="Sonraki ifade"
              data-testid="next-card"
              disabled={index === total - 1}
              onClick={() => go(index + 1)}
              className="disabled:opacity-30"
            >
              <ChevronRight size={20} aria-hidden="true" />
            </IconButton>
          </div>
        </>
      )}
      {gamify && <QuestCard quests={gamify.quests} />}
      <Link
        href="/today/history"
        className="inline-flex min-h-11 items-center font-semibold text-accent-text underline"
      >
        Önceki günler
      </Link>
    </section>
  );
}
