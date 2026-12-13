"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { useUserStore } from "./provider";
import type { DailyAssignment, StatusState, UserEvent } from "./db";

// Dexie's live query observes the IndexedDB reads the querier performs, so
// these refresh whenever any screen writes through the store. `undefined`
// means still loading.

export function useStatusMap(): Map<string, StatusState> | undefined {
  const store = useUserStore();
  return useLiveQuery(() => store.getStatusMap(), [store]);
}

export function useFavorites(): Set<string> | undefined {
  const store = useUserStore();
  return useLiveQuery(() => store.getFavorites(), [store]);
}

export function useAssignments(): DailyAssignment[] | undefined {
  const store = useUserStore();
  return useLiveQuery(() => store.listAssignments(), [store]);
}

export function useEvents(): UserEvent[] | undefined {
  const store = useUserStore();
  return useLiveQuery(() => store.listEvents(), [store]);
}
