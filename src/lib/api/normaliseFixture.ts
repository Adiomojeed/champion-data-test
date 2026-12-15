import type { ApiBye, ApiFixture, ApiMatch, ApiPlayedMatch, ApiScoredSquad } from "@/types/api";
import type { Fixture, Match, MatchSide, Round, Team, Venue } from "@/types/fixture";

/** A bye has one squad, no score and no venue. It is not a match (X1). */
export function isBye(match: ApiMatch): match is ApiBye {
  return match.status.code === "BYE";
}

function toSide(squad: ApiScoredSquad): MatchSide {
  return {
    team: { id: squad.id, code: squad.code, name: squad.name },
    score: { ...squad.score },
  };
}

function toMatch(match: ApiPlayedMatch, roundCode: string): Match {
  return {
    id: match.id,
    roundCode,
    utcStart: match.date.utcMatchStart,
    home: toSide(match.squads.home),
    away: toSide(match.squads.away),
    venue: { ...match.venue },
  };
}

const byName = (a: { name: string }, b: { name: string }) => a.name.localeCompare(b.name);

/**
 * Flattens phases > rounds > matches into a list of played matches, drops byes (X1) and
 * keeps finals rounds alongside Home & Away rounds (X2).
 */
export function normaliseFixture(api: ApiFixture): Fixture {
  const rounds: Round[] = [];
  const matches: Match[] = [];

  for (const phase of api.phases) {
    for (const round of phase.rounds) {
      rounds.push({
        id: round.id,
        code: round.code,
        name: round.name,
        number: round.number,
        phaseName: phase.name,
      });
      for (const match of round.matches) {
        if (!isBye(match)) matches.push(toMatch(match, round.code));
      }
    }
  }

  rounds.sort((a, b) => a.number - b.number);
  matches.sort((a, b) => a.utcStart.localeCompare(b.utcStart) || a.id - b.id);

  const teams = new Map<string, Team>();
  const venues = new Map<string, Venue>();
  for (const match of matches) {
    teams.set(match.home.team.code, match.home.team);
    teams.set(match.away.team.code, match.away.team);
    venues.set(match.venue.code, match.venue);
  }

  return {
    matches,
    rounds,
    teams: [...teams.values()].sort(byName),
    venues: [...venues.values()].sort(byName),
  };
}
