"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ComponentProps, MouseEvent } from "react";
import { flyTitle } from "@/lib/titleFlight";

type Props = Omit<ComponentProps<typeof Link>, "href"> & { href: string };

/** A Link that flies the `[data-flight-term]` inside it to the detail title (forward only). */
export function FlightLink({ href, onClick, ...rest }: Props) {
  const router = useRouter();
  const handle = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (flyTitle(e.currentTarget, () => router.push(href))) e.preventDefault();
  };
  return <Link href={href} onClick={handle} {...rest} />;
}
