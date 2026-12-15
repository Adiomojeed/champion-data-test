import { Button } from "@/components/ui/button";

/** Shown when the selected filters match no games, with a way back to all of them (X8). */
export function EmptyState({ onClear }: { onClear: () => void }) {
  return (
    <div className="border border-border bg-card px-4 py-8 text-center">
      <h2 className="text-lg">No matches found</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        No match meets all of the selected filters. Try a different round, team or venue.
      </p>
      <Button onClick={onClear} className="mt-4 h-11 px-6 text-sm font-bold uppercase">
        Clear filters
      </Button>
    </div>
  );
}
