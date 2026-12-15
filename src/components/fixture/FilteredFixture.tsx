"use client";

import { useFilters } from "@/hooks/useFilters";
import { filterMatches, hasFilters } from "@/lib/filters/fixtureFilters";
import type { Fixture } from "@/types/fixture";
import { EmptyState } from "./EmptyState";
import { Filters } from "./Filters";
import { MatchList } from "./MatchList";

/**
 * The filter bar and list for a loaded fixture. Round, team and venue combine (E3) and live
 * in the URL (E5).
 */
export function FilteredFixture({ fixture }: { fixture: Fixture }) {
  const { filters, setFilter, clearFilters } = useFilters(fixture);
  const matches = filterMatches(fixture.matches, filters);
  const filtered = hasFilters(filters);

  return (
    <div className="flex flex-col gap-6">
      <Filters
        fixture={fixture}
        filters={filters}
        filtered={filtered}
        onChange={setFilter}
        onClear={clearFilters}
      />
      {/* No visible count; screen readers still hear how many matches the filters leave. */}
      <p role="status" aria-live="polite" className="sr-only">
        {matches.length} {matches.length === 1 ? "match" : "matches"} found
      </p>
      {matches.length > 0 ? (
        <MatchList matches={matches} rounds={fixture.rounds} />
      ) : (
        <EmptyState onClear={clearFilters} />
      )}
    </div>
  );
}
