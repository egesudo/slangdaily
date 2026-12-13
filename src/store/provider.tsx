"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { requestPersistentStorage } from "@/lib/persist";
import { DexieUserStore, type UserStore } from "./user-store";

const StoreContext = createContext<UserStore | null>(null);

export function StoreProvider({
  children,
  store,
}: {
  children: ReactNode;
  store?: UserStore;
}) {
  // Lazy init keeps IndexedDB untouched during server rendering of the shell.
  const [value] = useState<UserStore>(() => store ?? new DexieUserStore());
  // Ask once, on first launch, so the browser does not evict the user's data.
  useEffect(() => {
    void (async () => {
      if (await value.getSetting<boolean>("persistAsked")) return;
      await requestPersistentStorage();
      await value.setSetting("persistAsked", true);
    })();
  }, [value]);
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useUserStore(): UserStore {
  const store = useContext(StoreContext);
  if (!store) throw new Error("useUserStore must be used inside <StoreProvider>");
  return store;
}
