import type { Score } from "@/types/fixture";

/**
 * A score that reads "9.10 (64)" (M5). The two parts stack on narrow screens to save width
 * (L6, X10). The losing side is dimmed; the winner is bold.
 */
export function ScoreText({ score, dimmed }: { score: Score; dimmed: boolean }) {
  return (
    <span
      className={`flex flex-col items-center tabular-nums sm:flex-row sm:gap-1 ${dimmed ? "text-white/70" : "font-bold"}`}
    >
      <span className="text-sm">{`${score.goals}.${score.behinds}`}</span>{" "}
      <span className="text-base">{`(${score.points})`}</span>
    </span>
  );
}
