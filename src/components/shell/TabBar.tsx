"use client";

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
  { id: "vocab", href: "/vocab", label: "Kelimelerim", Icon: BookMarked },
  { id: "practice", href: "/practice", label: "Pratik", Icon: MessagesSquare },
  { id: "progress", href: "/progress", label: "İlerleme", Icon: BarChart3 },
];

function isActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function TabBar() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Ana gezinme"
      className="fixed inset-x-0 bottom-0 z-10 border-t border-border bg-surface pb-[env(safe-area-inset-bottom)]"
    >
      <ul className="mx-auto flex max-w-[560px] items-stretch gap-1 px-2 py-2">
        {TABS.map(({ id, href, label, Icon }) => {
          const active = isActive(pathname, href);
          return (
            <li key={id} className="min-w-0 flex-1">
              <Link
                href={href}
                data-testid={`tab-${id}`}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-button px-1 py-1 text-[11px] font-semibold leading-tight transition-colors duration-(--dur-fast) ${
                  active ? "bg-accent text-on-accent" : "text-muted"
                }`}
              >
                <Icon size={20} aria-hidden="true" />
                <span className="max-w-full truncate">{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
