import type { ReactNode } from "react";
import { Illustration, type IllustrationName } from "@/components/icons/Illustrations";
import { Lemu } from "@/components/mascot/Lemu";

export function EmptyState({
  illustration,
  title,
  body,
  action,
  mascot = false,
}: {
  illustration: IllustrationName;
  title: string;
  body?: string;
  action?: ReactNode;
  /** Show a sleepy Lemu instead of the illustration. */
  mascot?: boolean;
}) {
  return (
    <div
      data-testid="empty-state"
      data-illustration={mascot ? undefined : illustration}
      data-mascot={mascot ? "" : undefined}
      className="flex flex-col items-center gap-3 px-4 py-8 text-center"
    >
      {mascot ? (
        <Lemu mood="sleepy" size={120} />
      ) : (
        <span className="text-ink">
          <Illustration name={illustration} />
        </span>
      )}
      <p className="font-heading text-h2 font-semibold text-balance">{title}</p>
      {body && <p className="max-w-[32ch] text-body text-muted text-balance">{body}</p>}
      {action}
    </div>
  );
}
