"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  BookMarked,
  MessagesSquare,
  Search,
  Sun,
  type LucideIcon,
} from "lucide-react";

const TABS: { id: string; href: string; label: string; Icon: LucideIcon }[] = [
  { id: "today", href: "/", label: "Bugün", Icon: Sun },
  { id: "explore", href: "/explore", label: "Keşfet", Icon: Search },
  { id: "vocab", href: "/vocab", label: "Kelimeler", Icon: BookMarked },
  { id: "practice", href: "/practice", label: "Pratik", Icon: MessagesSquare },
  { id: "progress", href: "/progress", label: "İlerleme", Icon: BarChart3 },
];

function isActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/" || pathname === "/quiz";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function TabBar() {
  const pathname = usePathname();
  const activeIndex = TABS.findIndex((t) => isActive(pathname, t.href));
  // Remember the last real tab so the hidden pill stays put, and appear without sliding
  // when coming back from a non-tab route (/settings, /e/*).
  const [pill, setPill] = useState({ active: activeIndex, last: Math.max(activeIndex, 0), instant: false });
  if (pill.active !== activeIndex) {
    setPill({
      active: activeIndex,
      last: activeIndex >= 0 ? activeIndex : pill.last,
      instant: pill.active < 0 && activeIndex >= 0,
    });
  }
  return (
    <nav
      aria-label="Ana gezinme"
      className="fixed inset-x-0 bottom-0 z-10 border-t border-border bg-surface pb-[env(safe-area-inset-bottom)]"
    >
      <ul className="relative mx-auto flex max-w-[560px] items-stretch gap-1 px-2 py-2">
        {/* One pill that slides under the active tab: 5 equal slots, 4px gaps. */}
        <li
          aria-hidden="true"
          data-testid="tab-indicator"
          data-index={activeIndex}
          data-instant={pill.instant}
          className="tab-indicator pointer-events-none absolute bottom-2 left-2 top-2 rounded-button bg-accent"
          style={{ ["--i" as string]: pill.active === activeIndex ? pill.last : Math.max(activeIndex, 0), opacity: activeIndex < 0 ? 0 : 1 }}
        />
        {TABS.map(({ id, href, label, Icon }) => {
          const active = isActive(pathname, href);
          return (
            <li key={id} className="min-w-0 flex-1">
              <Link
                href={href}
                data-testid={`tab-${id}`}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-button relative px-1 py-1 text-micro font-semibold transition-colors duration-(--dur-base) ${
                  active ? "text-on-accent" : "text-muted"
                }`}
              >
                <Icon size={24} aria-hidden="true" />
                <span className="max-w-full truncate">{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
