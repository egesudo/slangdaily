"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { useMemo } from "react";
import { computeXp, dayActivity, earnedBadges, levelFor } from "@/lib/gamify";
import { pickQuests, questProgress } from "@/lib/quests";
import { useToday } from "@/lib/useToday";
import { useAssignments, useEvents } from "@/store/hooks";
import { useUserStore } from "@/store/provider";

/** XP, level, today's quests and earned badges, live. `undefined` while loading. */
export function useGamify() {
  const store = useUserStore();
  const today = useToday();
  const events = useEvents();
  const assignments = useAssignments();
  const favorites = useLiveQuery(() => store.listFavorites(), [store]);
  const invite = useLiveQuery(async () => ({ v: await store.getSetting<string>("inviteCode") }), [store]);

  return useMemo(() => {
    if (!events || !assignments || !favorites || !invite) return undefined;
    const records = { events, assignments, favorites, hasPractice: !!invite.v?.trim() };
    const xp = computeXp(records);
    const day = dayActivity(records, today);
    const quests = pickQuests(today, records.hasPractice).map((quest) => {
      const progress = questProgress(quest, day);
      return { quest, progress, done: progress >= quest.target };
    });
    return { xp, level: levelFor(xp.total), quests, badges: earnedBadges(events) };
  }, [events, assignments, favorites, invite, today]);
}
