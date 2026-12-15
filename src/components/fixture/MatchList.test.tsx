import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { Match, Round } from "@/types/fixture";
import { MatchList } from "./MatchList";

const MCG = { id: 40, code: "MCG", name: "MCG", timeZone: "Australia/Melbourne" };

function match(id: number, roundCode: string, utcStart: string, home: string, away: string): Match {
  const side = (name: string) => ({
    team: { id, code: name.slice(0, 3).toUpperCase(), name },
    score: { goals: 10, behinds: id, points: 60 + id },
  });
  return { id, roundCode, utcStart, home: side(home), away: side(away), venue: MCG };
}

const rounds: Round[] = [
  { id: 1, code: "R01", name: "Round 1", number: 1, phaseName: "Home & Away" },
  { id: 24, code: "F01", name: "Finals Round 1", number: 24, phaseName: "Finals" },
];

const matches = [
  match(1, "R01", "2019-03-21T08:25:00.000Z", "Carlton", "Richmond"),
  match(2, "R01", "2019-03-23T05:35:00.000Z", "Adelaide Crows", "Hawthorn"),
  match(3, "F01", "2019-09-05T09:50:00.000Z", "Geelong Cats", "Collingwood"),
];

describe("MatchList", () => {
  it("renders one card per match (M1)", () => {
    render(<MatchList matches={matches} rounds={rounds} />);
    expect(screen.getAllByRole("article")).toHaveLength(3);
  });

  it("puts each round in its own section, titled with the round name (M1, X2)", () => {
    render(<MatchList matches={matches} rounds={rounds} />);
    const round1 = screen.getByRole("region", { name: "Round 1" });
    const finals = screen.getByRole("region", { name: "Finals Round 1" });

    expect(within(round1).getAllByRole("article")).toHaveLength(2);
    expect(within(finals).getByRole("article", { name: "Geelong Cats v Collingwood" })).toBeInTheDocument();
  });

  it("shows a date heading for each match day inside a round, in order (L3)", () => {
    render(<MatchList matches={matches} rounds={rounds} />);
    const round1 = screen.getByRole("region", { name: "Round 1" });
    const headings = within(round1).getAllByRole("heading", { level: 3 });

    expect(headings.map((h) => h.textContent)).toEqual(["// Thursday, March 21", "// Saturday, March 23"]);
  });
});
