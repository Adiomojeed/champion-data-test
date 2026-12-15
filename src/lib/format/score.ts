import type { Score } from "@/types/fixture";

/** A team's score as total points only, for example "64" (M5, as changed on 15 Dec 2026). */
export function formatScore({ points }: Score): string {
  return String(points);
}

export type MatchResult = "home" | "away" | "draw";

/** Which side won on points. Equal points is a draw, so no winner is highlighted (M5, X4). */
export function matchResult(home: Score, away: Score): MatchResult {
  if (home.points === away.points) return "draw";
  return home.points > away.points ? "home" : "away";
}

interface SideForSummary {
  name: string;
  score: Score;
}

/** One line on the result, for example "Richmond won by 33 points", or "Match drawn" (M5, X4). */
export function formatResultSummary(home: SideForSummary, away: SideForSummary): string {
  const result = matchResult(home.score, away.score);
  if (result === "draw") return "Match drawn";

  const winner = result === "home" ? home : away;
  const margin = Math.abs(home.score.points - away.score.points);
  return `${winner.name} won by ${margin} ${margin === 1 ? "point" : "points"}`;
}
