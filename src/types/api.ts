// Types for the Fixture API response, written from the live JSON (checked on 15 Dec 2026).
// Every field listed here appears in that data; nothing is guessed.

export interface ApiScore {
  goals: number;
  behinds: number;
  points: number;
}

export interface ApiSquad {
  id: number;
  code: string;
  name: string;
}

export interface ApiScoredSquad extends ApiSquad {
  score: ApiScore;
}

export interface ApiStatus {
  id: number;
  /** "COMP" for a played match, "BYE" for a bye in the 2019 data. */
  code: string;
  name: string;
  typeId: number;
  typeName: string;
}

export interface ApiMatchType {
  id: number;
  /** For example "REG", "QUAL", "GRAND" or "BYE". */
  code: string;
  name: string;
}

export interface ApiVenue {
  id: number;
  code: string;
  name: string;
  /** IANA time zone, for example "Australia/Perth". */
  timeZone: string;
}

export interface ApiMatchDate {
  /** Venue-local date, "YYYY-MM-DD". */
  startDate: string;
  /** Venue-local time, "HH:mm:ss". */
  startTime: string;
  /** ISO 8601 in UTC. */
  utcMatchStart: string;
}

/** A played match: two scored squads, a date and a venue. */
export interface ApiPlayedMatch {
  id: number;
  roundOrder: number;
  squads: { home: ApiScoredSquad; away: ApiScoredSquad };
  date: ApiMatchDate;
  status: ApiStatus;
  type: ApiMatchType;
  venue: ApiVenue;
}

/**
 * A bye: one squad only, with no score, date or venue. The `?: never` fields say those keys
 * are absent, so a played match is not assignable to ApiBye and isBye narrows correctly.
 */
export interface ApiBye {
  id: number;
  roundOrder: number;
  squads: { home: ApiSquad; away?: never };
  status: ApiStatus;
  type: ApiMatchType;
  date?: never;
  venue?: never;
}

export type ApiMatch = ApiPlayedMatch | ApiBye;

export interface ApiRound {
  id: number;
  /** "R01" to "R23", then "F01" to "F04". */
  code: string;
  /** For example "Round 3" or "Finals Round 1". */
  name: string;
  /** 1 to 27 across both phases. */
  number: number;
  phaseNumber: number;
  matches: ApiMatch[];
}

export interface ApiPhase {
  id: number;
  /** "HA" or "FIN". */
  code: string;
  name: string;
  rounds: ApiRound[];
}

export interface ApiFixture {
  competitionCode: string;
  competitionId: number;
  competitionName: string;
  competitionType: string;
  startDate: string;
  endDate: string;
  startYear: number;
  endYear: number;
  firstMatchStart: string;
  seasonId: number;
  phases: ApiPhase[];
}
