import type { ReactNode } from "react";
import { Illustration, type IllustrationName } from "@/components/icons/Illustrations";

export function EmptyState({
  illustration,
  title,
  body,
  action,
}: {
  illustration: IllustrationName;
  title: string;
  body?: string;
  action?: ReactNode;
}) {
  return (
    <div
      data-testid="empty-state"
      data-illustration={illustration}
      className="flex flex-col items-center gap-3 px-4 py-8 text-center"
    >
      <span className="text-ink">
        <Illustration name={illustration} />
      </span>
      <p className="font-heading text-h2 font-semibold text-balance">{title}</p>
      {body && <p className="max-w-[32ch] text-body text-muted text-balance">{body}</p>}
      {action}
    </div>
  );
}
