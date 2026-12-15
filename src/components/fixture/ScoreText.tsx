import { formatScore } from "@/lib/format/score";
import type { Score } from "@/types/fixture";

/** A team's points (M5). The losing side is dimmed; the winner is bold. */
export function ScoreText({ score, dimmed }: { score: Score; dimmed: boolean }) {
  return (
    <span
      className={`text-2xl tabular-nums sm:text-3xl ${dimmed ? "font-normal text-white/70" : "font-bold"}`}
    >
      {formatScore(score)}
    </span>
  );
}
