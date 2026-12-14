"use client";

import { useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";

// Counts back/forward navigations (popstate fires before the route renders). A counter,
// not a flag, so there is nothing to reset and no race with a pending commit.
// `native` is true when the browser already animated it (iOS edge-swipe back).
const nav = { pops: 0, native: false };
if (typeof window !== "undefined") {
  window.addEventListener("popstate", (e) => {
    nav.pops += 1;
    nav.native = (e as PopStateEvent & { hasUAVisualTransition?: boolean }).hasUAVisualTransition === true;
  });
}

function isDetail(pathname: string): boolean {
  return pathname.startsWith("/e/") || pathname === "/today/history";
}

function transitionFor(pathname: string, pop: boolean): string {
  if (pop) return nav.native ? "" : "route-back";
  return isDetail(pathname) ? "route-forward" : "route-enter";
}

/**
 * Wraps the page content (not the shell) and keys it by pathname so each screen
 * gets a short CSS enter animation. Pure CSS: the shell never remounts, and only
 * transform/opacity animate so layout and scroll restoration are untouched.
 * document.startViewTransition is deliberately not used: it would snapshot and
 * delay the commit of the App Router transition for no gain over these classes.
 */
export function RouteTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [state, setState] = useState<{ path: string; cls: string; pops: number }>({
    path: pathname,
    cls: "",
    pops: nav.pops,
  });
  let cls = state.cls;
  if (state.path !== pathname) {
    cls = transitionFor(pathname, nav.pops !== state.pops);
    setState({ path: pathname, cls, pops: nav.pops });
  }
  return (
    <main key={pathname} className={cls}>
      {children}
    </main>
  );
}
