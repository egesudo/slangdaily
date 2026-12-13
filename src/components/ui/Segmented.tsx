export interface SegmentOption<T extends string> {
  value: T;
  label: string;
  testId: string;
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
          onClick={() => onChange(o.value)}
          className={`min-h-11 min-w-0 flex-1 rounded-[8px] px-2 text-small font-semibold transition-colors duration-(--dur-fast) ${
            o.value === value ? "bg-accent text-on-accent" : "text-muted"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
