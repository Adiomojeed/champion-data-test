/** Grey placeholder blocks the size of a match card, shown while the fixture loads (X7). */
export function MatchListSkeleton({ cards = 4 }: { cards?: number }) {
  return (
    <div role="status" aria-label="Loading fixture" className="flex flex-col gap-2">
      <div className="mb-2 h-7 w-32 animate-pulse bg-white/10" />
      {Array.from({ length: cards }, (_, i) => (
        <div
          key={i}
          data-testid="match-card-skeleton"
          className="h-[196px] animate-pulse border border-border bg-white/10 sm:h-[186px]"
        />
      ))}
    </div>
  );
}
