"use client";

import { useEffect, useRef, useState } from "react";
import { getAllExpressions } from "@/content";
import { localDateKey } from "@/lib/dates";
import { pickDaily } from "@/lib/daily";
import { useAssignments, useStatusMap } from "@/store/hooks";
import { useUserStore } from "@/store/provider";

/** Today's local date key; re-evaluated when the tab becomes visible or focused. */
export function useToday(): string {
  const [today, setToday] = useState(() => localDateKey(new Date()));
  useEffect(() => {
    const update = () => setToday(localDateKey(new Date()));
    document.addEventListener("visibilitychange", update);
    window.addEventListener("focus", update);
    update();
    return () => {
      document.removeEventListener("visibilitychange", update);
      window.removeEventListener("focus", update);
    };
  }, []);
  return today;
}

/**
 * Today's saved assignment. When none exists yet it is picked from the other
 * days' assignments and saved once.
 */
export function useTodayAssignment(): { date: string; ids: string[] } | undefined {
  const store = useUserStore();
  const date = useToday();
  const assignments = useAssignments();
  const statusMap = useStatusMap();
  const started = useRef<string | null>(null);
  const hasToday = assignments?.some((a) => a.date === date) ?? false;
  const ready = assignments !== undefined && statusMap !== undefined;

  useEffect(() => {
    if (!ready || hasToday || started.current === date) return;
    started.current = date; // guards double effects in strict mode
    const ids = pickDaily({
      content: getAllExpressions(),
      statusMap,
      assignments: assignments.filter((a) => a.date !== date),
      date,
    });
    void (async () => {
      if (!(await store.getAssignment(date))) await store.saveAssignment(date, ids);
    })();
  }, [ready, hasToday, date, assignments, statusMap, store]);

  const today = assignments?.find((a) => a.date === date);
  return today ? { date, ids: today.expressionIds } : undefined;
}
