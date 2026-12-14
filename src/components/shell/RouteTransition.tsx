"use client";

import { useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";

// Set by the browser's back/forward navigation, which fires before the route renders.
const nav = { pop: false };
if (typeof window !== "undefined") {
  window.addEventListener("popstate", () => {
    nav.pop = true;
  });
}

function isDetail(pathname: string): boolean {
  return pathname.startsWith("/e/") || pathname === "/today/history";
}

function transitionFor(pathname: string, pop: boolean): string {
  if (isDetail(pathname)) return "route-forward";
  return pop ? "route-back" : "route-enter";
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
  const [state, setState] = useState<{ path: string; cls: string }>({ path: pathname, cls: "" });
  let cls = state.cls;
  if (state.path !== pathname) {
    cls = transitionFor(pathname, nav.pop);
    setState({ path: pathname, cls });
  }
  useEffect(() => {
    nav.pop = false;
  }, [pathname]);
  return (
    <main key={pathname} className={cls}>
      {children}
    </main>
  );
}
