"use client";

import { useEffect, useState, type ElementType, type ReactNode } from "react";

/**
 * Staggers its first children in once per mount. The class is dropped after the
 * animation has played so later list changes (typing a query) never replay it.
 */
export function StaggerList({
  as: Tag = "div",
  className = "",
  children,
}: {
  as?: ElementType;
  className?: string;
  children: ReactNode;
}) {
  const [active, setActive] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setActive(false), 700);
    return () => clearTimeout(t);
  }, []);
  return <Tag className={`${active ? "stagger-in " : ""}${className}`}>{children}</Tag>;
}
