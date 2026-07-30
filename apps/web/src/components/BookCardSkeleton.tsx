export function BookCardSkeleton() {
  return (
    <div className="animate-pulse rounded-lg border border-neutral-200 p-4">
      <div className="mb-3 h-24 w-full rounded bg-neutral-200" />
      <div className="mb-2 h-4 w-3/4 rounded bg-neutral-200" />
      <div className="h-3 w-1/2 rounded bg-neutral-200" />
    </div>
  );
}
