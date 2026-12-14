export function Skeleton({ className = "" }: { className?: string }) {
  return <div aria-hidden="true" className={`skeleton ${className}`} />;
}

/** Placeholder rows shown while a list loads from local storage. */
export function SkeletonRows({ count = 6 }: { count?: number }) {
  return (
    <div role="status" aria-busy="true" className="flex flex-col gap-2">
      <span className="sr-only">Yükleniyor</span>
      {Array.from({ length: count }, (_, i) => (
        <Skeleton key={i} className="h-[68px]" />
      ))}
    </div>
  );
}

/** A single large placeholder, announced like SkeletonRows. */
export function SkeletonBlock({ className = "" }: { className?: string }) {
  return (
    <div role="status" aria-busy="true">
      <span className="sr-only">Yükleniyor</span>
      <Skeleton className={className} />
    </div>
  );
}
