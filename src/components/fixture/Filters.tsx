"use client";

import { ArrowCounterClockwiseIcon } from "@phosphor-icons/react/ssr";
import type { FilterKey, FixtureFilters } from "@/lib/filters/fixtureFilters";
import type { Fixture } from "@/types/fixture";
import { FilterSelect } from "./FilterSelect";
import { RoundSelector } from "./RoundSelector";

interface FiltersProps {
  fixture: Fixture;
  filters: FixtureFilters;
  filtered: boolean;
  onChange: (key: FilterKey, value: string | undefined) => void;
  onClear: () => void;
}

/**
 * The filter bar above the list (L1): Team and Venue dropdowns with the clear-filters action
 * on the same row (E4), then the round row.
 */
export function Filters({ fixture, filters, filtered, onChange, onClear }: FiltersProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2 sm:gap-3">
        <FilterSelect
          label="Team"
          allLabel="All teams"
          value={filters.team}
          options={fixture.teams.map((t) => ({ value: t.code, label: t.name }))}
          onChange={(value) => onChange("team", value)}
        />
        <FilterSelect
          label="Venue"
          allLabel="All venues"
          value={filters.venue}
          options={fixture.venues.map((v) => ({ value: v.code, label: v.name }))}
          onChange={(value) => onChange("venue", value)}
        />
        {filtered && (
          <button
            type="button"
            aria-label="Clear filters"
            title="Clear filters"
            onClick={onClear}
            className="flex h-11 min-w-11 shrink-0 cursor-pointer items-center justify-center gap-2 px-2 text-sm font-bold text-white/80 uppercase hover:text-white sm:ml-auto"
          >
            <ArrowCounterClockwiseIcon aria-hidden="true" weight="bold" className="size-5 text-primary" />
            <span className="hidden sm:inline">Clear filters</span>
          </button>
        )}
      </div>
      <RoundSelector
        rounds={fixture.rounds}
        selected={filters.round}
        onSelect={(code) => onChange("round", code)}
      />
    </div>
  );
}
