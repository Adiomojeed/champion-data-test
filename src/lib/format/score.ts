import type { Score } from "@/types/fixture";

/** AFL score as goals.behinds (points), for example "9.10 (64)" (M5). */
export function formatScore({ goals, behinds, points }: Score): string {
  return `${goals}.${behinds} (${points})`;
}

export type MatchResult = "home" | "away" | "draw";

/** Which side won on points. Equal points is a draw, so no winner is highlighted (M5, X4). */
export function matchResult(home: Score, away: Score): MatchResult {
  if (home.points === away.points) return "draw";
  return home.points > away.points ? "home" : "away";
}
