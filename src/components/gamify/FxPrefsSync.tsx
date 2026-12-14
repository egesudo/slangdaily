"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { useEffect } from "react";
import { setFxPrefs } from "@/lib/fx";
import { useUserStore } from "@/store/provider";

/** Keeps fx() in step with the haptics (default on) and sound (default off) settings. */
export function FxPrefsSync() {
  const store = useUserStore();
  const p = useLiveQuery(
    async () => ({
      haptics: (await store.getSetting<boolean>("haptics")) !== false,
      sound: (await store.getSetting<boolean>("sound")) === true,
    }),
    [store],
  );
  useEffect(() => {
    if (p) setFxPrefs(p);
  }, [p]);
  return null;
}
