import { describe, expect, it } from "vitest";
import type { Fixture, Match, Round } from "@/types/fixture";
import { filterMatches, filtersToSearch, hasFilters, parseFilters } from "./fixtureFilters";

// Hand-written data: three teams, two venues, a Home & Away round and a finals round.
const MCG = { id: 40, code: "MCG", name: "MCG", timeZone: "Australia/Melbourne" };
const GABBA = { id: 20, code: "GABBA", name: "Gabba", timeZone: "Australia/Brisbane" };
const CARL = { id: 30, code: "CARL", name: "Carlton" };
const RICH = { id: 120, code: "RICH", name: "Richmond" };
const BL = { id: 19, code: "BL", name: "Brisbane Lions" };

const score = { goals: 10, behinds: 10, points: 70 };
const match = (id: number, roundCode: string, home: typeof CARL, away: typeof CARL, venue = MCG): Match => ({
  id,
  roundCode,
  utcStart: `2019-03-2${id}T08:25:00.000Z`,
  home: { team: home, score },
  away: { team: away, score },
  venue,
});

const matches = [
  match(1, "R03", CARL, RICH),
  match(2, "R03", BL, CARL, GABBA),
  match(3, "R04", RICH, BL, GABBA),
  match(4, "F01", RICH, CARL),
];

const rounds: Round[] = ["R03", "R04", "F01"].map((code, i) => ({
  id: i,
  code,
  name: code,
  number: i,
  phaseName: code.startsWith("F") ? "Finals" : "Home & Away",
}));
const fixture: Fixture = { matches, rounds, teams: [BL, CARL, RICH], venues: [GABBA, MCG] };

const ids = (list: Match[]) => list.map((m) => m.id);
const params = (query: string) => new URLSearchParams(query);

describe("filterMatches", () => {
  it("returns every match with no filters", () => {
    expect(ids(filterMatches(matches, {}))).toEqual([1, 2, 3, 4]);
  });

  it("filters by round, finals included (M7, M8)", () => {
    expect(ids(filterMatches(matches, { round: "R03" }))).toEqual([1, 2]);
    expect(ids(filterMatches(matches, { round: "F01" }))).toEqual([4]);
  });

  it("filters by team, home or away (E2)", () => {
    expect(ids(filterMatches(matches, { team: "BL" }))).toEqual([2, 3]);
  });

  it("filters by venue (E1)", () => {
    expect(ids(filterMatches(matches, { venue: "GABBA" }))).toEqual([2, 3]);
  });

  it("combines filters: every one must match (E3)", () => {
    expect(ids(filterMatches(matches, { round: "R03", team: "CARL" }))).toEqual([1, 2]);
    expect(ids(filterMatches(matches, { round: "R03", team: "CARL", venue: "GABBA" }))).toEqual([2]);
  });

  it("returns nothing when no match meets them all (X8)", () => {
    expect(filterMatches(matches, { round: "R04", team: "CARL" })).toEqual([]);
  });
});

describe("parseFilters", () => {
  it("reads round, team and venue codes from the query string (E5)", () => {
    expect(parseFilters(params("round=R03&team=CARL&venue=MCG"), fixture)).toEqual({
      round: "R03",
      team: "CARL",
      venue: "MCG",
    });
  });

  it("accepts lower case and stray spaces", () => {
    expect(parseFilters(params("round=f01&team=%20rich%20"), fixture)).toEqual({ round: "F01", team: "RICH" });
  });

  it("ignores values the fixture does not have, and unknown keys", () => {
    expect(parseFilters(params("round=R99&team=XYZ&venue=&colour=red"), fixture)).toEqual({});
  });
});

describe("filtersToSearch", () => {
  it("writes the filters in a fixed order", () => {
    expect(filtersToSearch({ venue: "MCG", round: "R03", team: "CARL" })).toBe("?round=R03&team=CARL&venue=MCG");
  });

  it("returns an empty string with no filters", () => {
    expect(filtersToSearch({})).toBe("");
  });

  it("round-trips through parseFilters", () => {
    const filters = { round: "F01", venue: "GABBA" };
    expect(parseFilters(params(filtersToSearch(filters)), fixture)).toEqual(filters);
  });
});

describe("hasFilters", () => {
  it("is true only when a filter is set", () => {
    expect(hasFilters({})).toBe(false);
    expect(hasFilters({ team: "CARL" })).toBe(true);
  });
});
