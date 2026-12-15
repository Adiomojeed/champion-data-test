import { describe, expect, it } from "vitest";
import type { ApiBye, ApiFixture, ApiPlayedMatch, ApiRound } from "@/types/api";
import { isBye, normaliseFixture } from "./normaliseFixture";

// Hand-written data in the shape of the real API, so these tests run without a network.

const MCG = { id: 40, code: "MCG", name: "MCG", timeZone: "Australia/Melbourne" };
const OPTUS = { id: 151, code: "OS", name: "Optus Stadium", timeZone: "Australia/Perth" };

const COMPLETE = { id: 22, code: "COMP", name: "Complete", typeId: 4, typeName: "Complete" };
const BYE_STATUS = { id: 24, code: "BYE", name: "Bye", typeId: 1, typeName: "Unscheduled" };

function played(
  id: number,
  utcMatchStart: string,
  home: [code: string, name: string, goals: number, behinds: number],
  away: [code: string, name: string, goals: number, behinds: number],
  venue = MCG,
): ApiPlayedMatch {
  const squad = ([code, name, goals, behinds]: typeof home, squadId: number) => ({
    id: squadId,
    code,
    name,
    score: { goals, behinds, points: goals * 6 + behinds },
  });
  return {
    id,
    roundOrder: 1,
    squads: { home: squad(home, id * 10 + 1), away: squad(away, id * 10 + 2) },
    date: { startDate: utcMatchStart.slice(0, 10), startTime: "19:25:00", utcMatchStart },
    status: COMPLETE,
    type: { id: 1, name: "Regular Season", code: "REG" },
    venue,
  };
}

function bye(id: number, code: string, name: string): ApiBye {
  return {
    id,
    roundOrder: 9,
    squads: { home: { id: id * 10, code, name } },
    status: BYE_STATUS,
    type: { id: 2, name: "Bye", code: "BYE" },
  };
}

function round(code: string, name: string, num: number, matches: ApiRound["matches"]): ApiRound {
  return { id: num, code, name, number: num, phaseNumber: 1, matches };
}

function fixtureOf(phases: ApiFixture["phases"]): ApiFixture {
  return {
    competitionCode: "TEST",
    competitionId: 1,
    competitionName: "Test season",
    competitionType: "Premiership",
    startDate: "2019-03-21",
    endDate: "2019-09-28",
    startYear: 2019,
    endYear: 2019,
    firstMatchStart: "2019-03-21T08:25:00.000Z",
    seasonId: 2019,
    phases,
  };
}

// Round 1: two matches listed out of kick-off order. Round 2: one match and one bye.
// Finals Round 1: one match, in a second phase.
const lateR1 = played(2, "2019-03-23T10:10:00.000Z", ["WCE", "West Coast Eagles", 12, 8], ["BL", "Brisbane Lions", 10, 9], OPTUS);
const earlyR1 = played(1, "2019-03-21T08:25:00.000Z", ["CARL", "Carlton", 9, 10], ["RICH", "Richmond", 14, 13]);
const r2Match = played(3, "2019-03-28T08:50:00.000Z", ["RICH", "Richmond", 10, 6], ["CARL", "Carlton", 9, 12]);
const r2Bye = bye(4, "HAW", "Hawthorn");
const final = played(5, "2019-09-06T09:50:00.000Z", ["RICH", "Richmond", 12, 13], ["BL", "Brisbane Lions", 9, 8]);

const sample = fixtureOf([
  {
    id: 1,
    code: "HA",
    name: "Home & Away",
    rounds: [
      round("R01", "Round 1", 1, [lateR1, earlyR1]),
      round("R02", "Round 2", 2, [r2Bye, r2Match]),
    ],
  },
  {
    id: 2,
    code: "FIN",
    name: "Finals",
    rounds: [round("F01", "Finals Round 1", 24, [final])],
  },
]);

describe("isBye", () => {
  it("recognises a bye by its status", () => {
    expect(isBye(r2Bye)).toBe(true);
    expect(isBye(r2Match)).toBe(false);
  });
});

describe("normaliseFixture", () => {
  const result = normaliseFixture(sample);

  it("flattens every played match from every round and phase (M1)", () => {
    expect(result.matches.map((m) => m.id).sort()).toEqual([1, 2, 3, 5]);
  });

  it("drops byes and keeps the real match in a round that has one (X1)", () => {
    expect(result.matches.some((m) => m.id === r2Bye.id)).toBe(false);
    expect(result.matches.filter((m) => m.roundCode === "R02").map((m) => m.id)).toEqual([3]);
    expect(result.teams.map((t) => t.code)).not.toContain("HAW");
  });

  it("keeps finals rounds and their matches, with the phase name (X2)", () => {
    expect(result.rounds.map((r) => r.code)).toEqual(["R01", "R02", "F01"]);
    expect(result.rounds[2]).toEqual({
      id: 24,
      code: "F01",
      name: "Finals Round 1",
      number: 24,
      phaseName: "Finals",
    });
    expect(result.matches.find((m) => m.id === final.id)?.roundCode).toBe("F01");
  });

  it("orders matches by kick-off time, not by API order", () => {
    expect(result.matches.map((m) => m.id)).toEqual([1, 2, 3, 5]);
  });

  it("maps every field of a played match", () => {
    expect(result.matches[0]).toEqual({
      id: 1,
      roundCode: "R01",
      utcStart: "2019-03-21T08:25:00.000Z",
      home: { team: { id: 11, code: "CARL", name: "Carlton" }, score: { goals: 9, behinds: 10, points: 64 } },
      away: { team: { id: 12, code: "RICH", name: "Richmond" }, score: { goals: 14, behinds: 13, points: 97 } },
      venue: MCG,
    });
  });

  it("lists each team and venue once, sorted by name (E1, E2)", () => {
    expect(result.teams.map((t) => t.name)).toEqual([
      "Brisbane Lions",
      "Carlton",
      "Richmond",
      "West Coast Eagles",
    ]);
    expect(result.venues.map((v) => v.name)).toEqual(["MCG", "Optus Stadium"]);
  });

  it("keeps a round that holds only byes, with no matches in it", () => {
    const onlyByes = normaliseFixture(
      fixtureOf([
        { id: 1, code: "HA", name: "Home & Away", rounds: [round("R01", "Round 1", 1, [r2Bye])] },
      ]),
    );
    expect(onlyByes.rounds.map((r) => r.code)).toEqual(["R01"]);
    expect(onlyByes.matches).toEqual([]);
    expect(onlyByes.teams).toEqual([]);
    expect(onlyByes.venues).toEqual([]);
  });
});
