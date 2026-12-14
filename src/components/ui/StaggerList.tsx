"use client";

import { useEffect, useState, type ElementType, type ReactNode } from "react";

/**
 * Staggers its first children in once per mount. The class is dropped after the
 * animation has played so later list changes (typing a query) never replay it. Pass a
 * `played`/`setPlayed` pair owned by the page so the stagger also does not replay when the list is
 * unmounted for an empty state and comes back.
 */
export function StaggerList({
  as: Tag = "div",
  className = "",
  played = false,
  setPlayed,
  children,
}: {
  as?: ElementType;
  className?: string;
  /** Page-level state: true once a StaggerList has run (pass the stable setState as setPlayed). */
  played?: boolean;
  setPlayed?: (v: boolean) => void;
  children: ReactNode;
}) {
  const [active, setActive] = useState(!played);
  useEffect(() => {
    const t = setTimeout(() => setActive(false), 700);
    return () => {
      clearTimeout(t);
      setPlayed?.(true);
    };
  }, [setPlayed]);
  return <Tag className={`${active ? "stagger-in " : ""}${className}`}>{children}</Tag>;
}
