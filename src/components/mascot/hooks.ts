"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { useEffect, useState, useSyncExternalStore } from "react";
import { useUserStore } from "@/store/provider";

const noop = () => () => {};

/** Local hour on the client; a neutral midday on the server so SSR markup is stable. */
export function useHour(): number {
  return useSyncExternalStore(noop, () => new Date().getHours(), () => 12);
}

/** `showMascot` setting (default on). `undefined` while loading. */
export function useShowMascot(): boolean | undefined {
  const store = useUserStore();
  const v = useLiveQuery(async () => ({ v: await store.getSetting<boolean>("showMascot") }), [store]);
  return v === undefined ? undefined : v.v !== false;
}

/**
 * True for `ms` after `value` grows during this session. The first defined value is the
 * baseline, so data arriving on load (or a reload) never counts as an increase.
 */
export function useJustIncreased(value: number | undefined, ms = 2400): boolean {
  const [base, setBase] = useState(value);
  const [bump, setBump] = useState(0);
  const [settled, setSettled] = useState(0);
  if (value !== base) {
    setBase(value);
    if (base !== undefined && value !== undefined && value > base) setBump(bump + 1);
  }
  useEffect(() => {
    if (!bump) return;
    const t = setTimeout(() => setSettled(bump), ms);
    return () => clearTimeout(t);
  }, [bump, ms]);
  return bump > settled;
}
