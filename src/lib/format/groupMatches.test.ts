import { describe, expect, it } from "vitest";
import type { Match, Round } from "@/types/fixture";
import { groupMatches } from "./groupMatches";

const MCG = { id: 40, code: "MCG", name: "MCG", timeZone: "Australia/Melbourne" };
const PERTH = { id: 2, code: "OS", name: "Optus Stadium", timeZone: "Australia/Perth" };

function match(id: number, roundCode: string, utcStart: string, venue = MCG): Match {
  const side = (code: string) => ({
    team: { id, code, name: code },
    score: { goals: 1, behinds: 1, points: 7 },
  });
  return { id, roundCode, utcStart, home: side(`H${id}`), away: side(`A${id}`), venue };
}

const round = (code: string, name: string, number: number): Round => ({
  id: number,
  code,
  name,
  number,
  phaseName: code.startsWith("F") ? "Finals" : "Home & Away",
});

const rounds = [round("R01", "Round 1", 1), round("R02", "Round 2", 2), round("F01", "Finals Round 1", 24)];

describe("groupMatches", () => {
  it("makes one section per round, in round order, finals included (M1, X2)", () => {
    const groups = groupMatches(
      [
        match(3, "F01", "2019-09-05T09:50:00.000Z"),
        match(1, "R01", "2019-03-21T08:25:00.000Z"),
        match(2, "R02", "2019-03-28T08:50:00.000Z"),
      ],
      rounds,
    );
    expect(groups.map((g) => g.round.name)).toEqual(["Round 1", "Round 2", "Finals Round 1"]);
  });

  it("groups a round's matches by day, in date order, with a heading per day (L3)", () => {
    const groups = groupMatches(
      [
        match(3, "R01", "2019-03-23T05:35:00.000Z"),
        match(1, "R01", "2019-03-21T08:25:00.000Z"),
        match(2, "R01", "2019-03-23T02:10:00.000Z"),
      ],
      rounds,
    );
    const [round1] = groups;
    expect(round1.days.map((d) => d.heading)).toEqual(["Thursday, March 21", "Saturday, March 23"]);
    expect(round1.days[1].matches.map((m) => m.id)).toEqual([2, 3]);
  });

  it("uses the venue's local day, so a late Perth game and an early Melbourne game can differ", () => {
    // Hand-made: 15:30 UTC is 2:30 am Sunday in Melbourne but 11:30 pm Saturday in Perth.
    const groups = groupMatches(
      [
        match(1, "R01", "2019-03-23T15:30:00.000Z", PERTH),
        match(2, "R01", "2019-03-23T15:30:00.000Z", MCG),
      ],
      rounds,
    );
    expect(groups[0].days.map((d) => [d.heading, d.matches.map((m) => m.id)])).toEqual([
      ["Saturday, March 23", [1]],
      ["Sunday, March 24", [2]],
    ]);
  });

  it("leaves out rounds that have no matches", () => {
    const groups = groupMatches([match(1, "R02", "2019-03-28T08:50:00.000Z")], rounds);
    expect(groups.map((g) => g.round.code)).toEqual(["R02"]);
  });

  it("returns nothing for no matches", () => {
    expect(groupMatches([], rounds)).toEqual([]);
  });
});
