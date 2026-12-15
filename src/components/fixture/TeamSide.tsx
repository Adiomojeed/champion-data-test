import type { Team } from "@/types/fixture";
import { TeamLogo } from "./TeamLogo";

interface TeamSideProps {
  team: Team;
  side: "home" | "away";
  won: boolean;
}

/**
 * One team's half of a match card (L4). On mobile the logo sits above the name (L6); from
 * the sm breakpoint the home side reads "name logo" and the away side "logo name".
 */
export function TeamSide({ team, side, won }: TeamSideProps) {
  const layout =
    side === "home"
      ? "sm:flex-row-reverse sm:justify-start sm:text-right"
      : "sm:flex-row sm:justify-start sm:text-left";

  return (
    // On mobile the side sits at the top of the card's row, so both logos line up even when
    // only one name wraps onto two lines. From sm it is one row, centred.
    <div
      className={`flex min-w-0 flex-col items-center gap-2 self-start text-center sm:gap-4 sm:self-center ${layout}`}
    >
      <TeamLogo team={team} />
      <span
        className={`min-w-0 text-[15px] leading-tight break-words sm:text-base ${won ? "font-bold" : "font-normal text-white/85"}`}
      >
        {team.name}
        {won && <span className="sr-only"> (winner)</span>}
      </span>
    </div>
  );
}
