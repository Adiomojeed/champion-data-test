import { describe, expect, it } from "vitest";
import { formatResultSummary, formatScore, matchResult } from "./score";

describe("formatScore", () => {
  it("shows total points only (M5)", () => {
    expect(formatScore({ goals: 9, behinds: 10, points: 64 })).toBe("64");
    expect(formatScore({ goals: 17, behinds: 12, points: 114 })).toBe("114");
  });

  it("shows a scoreless side as 0", () => {
    expect(formatScore({ goals: 0, behinds: 0, points: 0 })).toBe("0");
  });
});

describe("matchResult", () => {
  it("picks the side with more points (M5)", () => {
    // Round 1, 2019: Carlton 64 v Richmond 97.
    expect(
      matchResult({ goals: 9, behinds: 10, points: 64 }, { goals: 14, behinds: 13, points: 97 }),
    ).toBe("away");
    expect(
      matchResult({ goals: 17, behinds: 12, points: 114 }, { goals: 3, behinds: 7, points: 25 }),
    ).toBe("home");
  });

  it("calls equal points a draw, even with different goals and behinds (X4)", () => {
    // Hand-made: the 2019 data has no draws.
    expect(
      matchResult({ goals: 10, behinds: 10, points: 70 }, { goals: 11, behinds: 4, points: 70 }),
    ).toBe("draw");
  });

  it("decides on points, not goals", () => {
    // Hand-made: more goals but fewer points still loses.
    expect(
      matchResult({ goals: 12, behinds: 2, points: 74 }, { goals: 11, behinds: 9, points: 75 }),
    ).toBe("away");
  });
});

describe("formatResultSummary", () => {
  const side = (name: string, points: number) => ({ name, score: { goals: 0, behinds: 0, points } });

  it("names the winner and the margin in points (M5)", () => {
    // Round 1, 2019: Carlton 64 v Richmond 97.
    expect(formatResultSummary(side("Carlton", 64), side("Richmond", 97))).toBe(
      "Richmond won by 33 points",
    );
    // 2019 Grand Final: Richmond 114 v GWS GIANTS 25.
    expect(formatResultSummary(side("Richmond", 114), side("GWS GIANTS", 25))).toBe(
      "Richmond won by 89 points",
    );
  });

  it("uses the singular for a one-point margin", () => {
    expect(formatResultSummary(side("Carlton", 70), side("Richmond", 69))).toBe(
      "Carlton won by 1 point",
    );
  });

  it("says the match was drawn when points are equal (X4)", () => {
    expect(formatResultSummary(side("Carlton", 70), side("Richmond", 70))).toBe("Match drawn");
  });
});
