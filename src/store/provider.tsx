"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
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
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useUserStore(): UserStore {
  const store = useContext(StoreContext);
  if (!store) throw new Error("useUserStore must be used inside <StoreProvider>");
  return store;
}
