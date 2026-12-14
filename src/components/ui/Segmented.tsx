export interface SegmentOption<T extends string> {
  value: T;
  label: string;
  testId: string;
  /** Optional count, shown as a small badge after the label. */
  count?: number;
}

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: SegmentOption<T>[];
  value: T;
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="flex gap-1 rounded-button border border-border bg-surface p-1"
    >
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          data-testid={o.testId}
          aria-pressed={o.value === value}
          aria-label={o.count !== undefined ? `${o.label}, ${o.count}` : undefined}
          onClick={() => onChange(o.value)}
          className={`press inline-flex min-h-11 min-w-0 flex-1 basis-0 items-center justify-center gap-1 rounded-[8px] px-1 text-[13px] font-semibold ${
            o.value === value ? "bg-accent text-on-accent" : "text-muted"
          }`}
        >
          <span className="min-w-0 truncate">{o.label}</span>
          {o.count !== undefined && (
            <span
              data-testid={`${o.testId}-count`}
              className={`inline-flex h-[18px] min-w-[18px] shrink-0 items-center justify-center rounded-full px-1 text-micro tabular-nums ${
                o.value === value ? "bg-on-accent/15" : "bg-ink/10 text-ink"
              }`}
            >
              {o.count}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}
