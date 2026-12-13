export function StatTile({
  label,
  value,
  testId,
}: {
  label: string;
  value: number;
  testId: string;
}) {
  return (
    <div className="flex flex-col gap-1 rounded-card border border-border bg-surface p-4">
      <span className="text-micro font-semibold uppercase tracking-[0.04em] text-muted">
        {label}
      </span>
      <span data-testid={testId} className="font-heading text-display font-bold">
        {value}
      </span>
    </div>
  );
}
