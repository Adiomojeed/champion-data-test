import type { Match, Round } from "@/types/fixture";
import { formatDateHeading, venueDateKey } from "./dateTime";

export interface DayGroup {
  /** Venue-local date, "YYYY-MM-DD". */
  key: string;
  /** For example "Thursday March 21". */
  heading: string;
  matches: Match[];
}

export interface RoundGroup {
  round: Round;
  days: DayGroup[];
}

/**
 * Groups matches by round (M1), then by venue-local day within each round, in date order
 * (L3). Rounds keep the given order; a round with no matches is left out.
 */
export function groupMatches(matches: Match[], rounds: Round[]): RoundGroup[] {
  const groups: RoundGroup[] = [];

  for (const round of rounds) {
    const inRound = matches
      .filter((match) => match.roundCode === round.code)
      .sort((a, b) => a.utcStart.localeCompare(b.utcStart));
    if (inRound.length === 0) continue;

    const days = new Map<string, DayGroup>();
    for (const match of inRound) {
      const key = venueDateKey(match.utcStart, match.venue.timeZone);
      const day = days.get(key) ?? {
        key,
        heading: formatDateHeading(match.utcStart, match.venue.timeZone),
        matches: [],
      };
      day.matches.push(match);
      days.set(key, day);
    }

    groups.push({ round, days: [...days.values()].sort((a, b) => a.key.localeCompare(b.key)) });
  }

  return groups;
}
