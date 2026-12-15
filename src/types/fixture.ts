// Domain types the UI works with, produced by normaliseFixture. Byes never become a Match.

export interface Team {
  id: number;
  code: string;
  name: string;
}

export interface Score {
  goals: number;
  behinds: number;
  points: number;
}

export interface MatchSide {
  team: Team;
  score: Score;
}

export interface Venue {
  id: number;
  code: string;
  name: string;
  timeZone: string;
}

export interface Round {
  id: number;
  code: string;
  name: string;
  number: number;
  phaseName: string;
}

export interface Match {
  id: number;
  roundCode: string;
  /** ISO 8601 in UTC. Format it in venue.timeZone, never the browser's zone. */
  utcStart: string;
  home: MatchSide;
  away: MatchSide;
  venue: Venue;
}

export interface Fixture {
  /** Played matches only, in kick-off order. */
  matches: Match[];
  /** Every round, Home & Away then finals, in round order. */
  rounds: Round[];
  /** Teams that play at least one match, sorted by name. */
  teams: Team[];
  /** Venues that host at least one match, sorted by name. */
  venues: Venue[];
}
