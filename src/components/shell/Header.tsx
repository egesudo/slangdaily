import Link from "next/link";
import { Settings } from "lucide-react";

export function Header() {
  return (
    <header className="flex items-center justify-between py-3">
      <Link
        href="/"
        className="flex min-h-11 items-center font-heading text-h2 font-bold tracking-tight text-ink"
      >
        SlangDaily
      </Link>
      <Link
        href="/settings"
        aria-label="Ayarlar"
        className="flex size-11 items-center justify-center rounded-button text-ink"
      >
        <Settings size={22} aria-hidden="true" />
      </Link>
    </header>
  );
}
