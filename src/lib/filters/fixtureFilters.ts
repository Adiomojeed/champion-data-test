import type { Fixture, Match } from "@/types/fixture";

/** Selected filters, as codes. A missing key means "all". */
export interface FixtureFilters {
  round?: string;
  team?: string;
  venue?: string;
}

export const FILTER_KEYS = ["round", "team", "venue"] as const;
export type FilterKey = (typeof FILTER_KEYS)[number];

interface ReadableParams {
  get(name: string): string | null;
}

/**
 * Reads filters from the URL query string (E5). Values are round, team and venue codes; any
 * value the fixture does not contain is ignored, so a bad link shows all matches.
 */
export function parseFilters(params: ReadableParams, fixture: Fixture): FixtureFilters {
  const valid: Record<FilterKey, Set<string>> = {
    round: new Set(fixture.rounds.map((r) => r.code)),
    team: new Set(fixture.teams.map((t) => t.code)),
    venue: new Set(fixture.venues.map((v) => v.code)),
  };

  const filters: FixtureFilters = {};
  for (const key of FILTER_KEYS) {
    const value = params.get(key)?.trim().toUpperCase();
    if (value && valid[key].has(value)) filters[key] = value;
  }
  return filters;
}

/** Builds the query string for a set of filters, in a fixed key order ("" when none). */
export function filtersToSearch(filters: FixtureFilters): string {
  const params = new URLSearchParams();
  for (const key of FILTER_KEYS) {
    const value = filters[key];
    if (value) params.set(key, value);
  }
  const search = params.toString();
  return search ? `?${search}` : "";
}

/** Keeps matches that meet every selected filter: round, team (home or away) and venue (E3). */
export function filterMatches(matches: Match[], filters: FixtureFilters): Match[] {
  return matches.filter(
    (match) =>
      (!filters.round || match.roundCode === filters.round) &&
      (!filters.team || match.home.team.code === filters.team || match.away.team.code === filters.team) &&
      (!filters.venue || match.venue.code === filters.venue),
  );
}

export function hasFilters(filters: FixtureFilters): boolean {
  return FILTER_KEYS.some((key) => Boolean(filters[key]));
}
