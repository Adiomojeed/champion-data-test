import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { Match } from "@/types/fixture";
import { MatchCard } from "./MatchCard";

// Round 1, 2019, as the normaliser produces it.
const carltonRichmond: Match = {
  id: 199470609,
  roundCode: "R01",
  utcStart: "2019-03-21T08:25:00.000Z",
  home: { team: { id: 30, code: "CARL", name: "Carlton" }, score: { goals: 9, behinds: 10, points: 64 } },
  away: { team: { id: 120, code: "RICH", name: "Richmond" }, score: { goals: 14, behinds: 13, points: 97 } },
  venue: { id: 40, code: "MCG", name: "MCG", timeZone: "Australia/Melbourne" },
};

// Hand-made: the 2019 data has no draws.
const draw: Match = {
  ...carltonRichmond,
  home: { ...carltonRichmond.home, score: { goals: 10, behinds: 10, points: 70 } },
  away: { ...carltonRichmond.away, score: { goals: 11, behinds: 4, points: 70 } },
};

const card = () => screen.getByRole("article", { name: "Carlton v Richmond" });

describe("MatchCard", () => {
  it("shows both team names (M3)", () => {
    render(<MatchCard match={carltonRichmond} />);
    expect(within(card()).getByText("Carlton")).toBeInTheDocument();
    expect(within(card()).getByText("Richmond")).toBeInTheDocument();
  });

  it("shows both logos from S3 by team code, with alt text (M4, O7)", () => {
    render(<MatchCard match={carltonRichmond} />);
    expect(screen.getByRole("img", { name: "Carlton logo" })).toHaveAttribute(
      "src",
      "https://react-code-test.s3.ap-southeast-2.amazonaws.com/logos/CARL.svg",
    );
    expect(screen.getByRole("img", { name: "Richmond logo" })).toHaveAttribute(
      "src",
      "https://react-code-test.s3.ap-southeast-2.amazonaws.com/logos/RICH.svg",
    );
  });

  it("pins both team sides to the top on mobile so the logos line up, centred from sm", () => {
    render(<MatchCard match={carltonRichmond} />);
    for (const name of ["Carlton logo", "Richmond logo"]) {
      const side = screen.getByRole("img", { name }).closest(".flex-col");
      expect(side).toHaveClass("self-start", "sm:self-center");
    }
  });

  it("puts home on the left and away on the right (L4)", () => {
    render(<MatchCard match={carltonRichmond} />);
    const text = card().textContent ?? "";
    expect(text.indexOf("Carlton")).toBeLessThan(text.indexOf("64"));
    expect(text.indexOf("64")).toBeLessThan(text.indexOf("97"));
    expect(text.indexOf("97")).toBeLessThan(text.indexOf("Richmond"));
  });

  it("shows both scores as points only, without goals and behinds (M5, L7)", () => {
    render(<MatchCard match={carltonRichmond} />);
    expect(within(card()).getByText("64")).toBeInTheDocument();
    expect(within(card()).getByText("97")).toBeInTheDocument();
    expect(card()).not.toHaveTextContent("9.10");
    expect(card()).not.toHaveTextContent("14.13");
  });

  it("marks the winner for screen readers too, not only by weight (M5)", () => {
    render(<MatchCard match={carltonRichmond} />);
    expect(within(card()).getByText("(winner)")).toBeInTheDocument();
    expect(within(card()).getByText("Richmond")).toHaveTextContent("Richmond (winner)");
    expect(within(card()).getByText("Carlton")).not.toHaveTextContent("winner");
  });

  it("shows a draw with no winner highlighted (X4)", () => {
    render(<MatchCard match={draw} />);
    expect(within(card()).queryByText("(winner)")).not.toBeInTheDocument();
    expect(within(card()).getByText("Match drawn")).toBeInTheDocument();
  });

  it("shows the kick-off time in the venue's zone, as a machine-readable time, then (FT) (M2, L5)", () => {
    render(<MatchCard match={carltonRichmond} />);
    const time = within(card()).getByText("7:25 pm AEDT");
    expect(time.tagName).toBe("TIME");
    expect(time).toHaveAttribute("datetime", "2019-03-21T08:25:00.000Z");
    expect(time.parentElement).toHaveTextContent("7:25 pm AEDT (FT)");
    expect(within(card()).getByTitle("Full time")).toHaveTextContent("(FT)");
  });

  it("shows who won and by how many points, above the venue (M5)", () => {
    render(<MatchCard match={carltonRichmond} />);
    const summary = within(card()).getByText("Richmond won by 33 points");
    const venue = within(card()).getByText("MCG");
    expect(summary.compareDocumentPosition(venue) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("shows the venue name (M6)", () => {
    render(<MatchCard match={carltonRichmond} />);
    expect(within(card()).getByText("MCG")).toBeInTheDocument();
  });
});
