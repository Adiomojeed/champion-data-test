import { formatMatchTime } from "@/lib/format/dateTime";
import { matchResult } from "@/lib/format/score";
import type { Match } from "@/types/fixture";
import { ScoreText } from "./ScoreText";
import { TeamSide } from "./TeamSide";

/**
 * A full-width match card (L4): home on the left, away on the right, the venue-local
 * kick-off time at the top centre (L5), scores in the centre (L7) and the venue underneath (M6).
 */
export function MatchCard({ match }: { match: Match }) {
  const { home, away, venue, utcStart } = match;
  const result = matchResult(home.score, away.score);

  return (
    <article
      aria-label={`${home.team.name} v ${away.team.name}`}
      className="border border-border bg-card px-3 py-3 sm:px-6 sm:py-4"
    >
      <p className="text-center text-xs font-medium tracking-wide text-muted-foreground uppercase">
        <time dateTime={utcStart}>{formatMatchTime(utcStart, venue.timeZone)}</time>
      </p>

      <div className="mt-2 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 sm:gap-6">
        <TeamSide team={home.team} side="home" won={result === "home"} />

        <div className="flex flex-col items-center gap-1">
          <div className="flex items-center gap-2 sm:gap-3">
            <ScoreText score={home.score} dimmed={result === "away"} />
            <span aria-hidden="true" className="text-muted-foreground">
              –
            </span>
            <ScoreText score={away.score} dimmed={result === "home"} />
          </div>
          {result === "draw" && (
            <span className="text-xs font-bold tracking-wide uppercase">Draw</span>
          )}
        </div>

        <TeamSide team={away.team} side="away" won={result === "away"} />
      </div>

      <p className="mt-2 text-center text-xs text-muted-foreground">{venue.name}</p>
    </article>
  );
}
