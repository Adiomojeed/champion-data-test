import { formatMatchTime } from "@/lib/format/dateTime";
import { formatResultSummary, matchResult } from "@/lib/format/score";
import type { Match } from "@/types/fixture";
import { ScoreText } from "./ScoreText";
import { TeamSide } from "./TeamSide";

/**
 * A full-width match card (L4): home on the left, away on the right, the venue-local
 * kick-off time at the top centre (L5), scores in the centre (L7), then the result and the
 * venue underneath (M5, M6).
 */
export function MatchCard({ match }: { match: Match }) {
  const { home, away, venue, utcStart } = match;
  const result = matchResult(home.score, away.score);
  const summary = formatResultSummary(
    { name: home.team.name, score: home.score },
    { name: away.team.name, score: away.score },
  );

  return (
    <article
      aria-label={`${home.team.name} v ${away.team.name}`}
      className="border border-border bg-card px-3 py-3 sm:px-6 sm:py-4"
    >
      <p className="text-center text-[13px] font-medium tracking-wide text-muted-foreground uppercase">
        <time dateTime={utcStart}>{formatMatchTime(utcStart, venue.timeZone)}</time>
        {/* Every match in the data is complete, so the time is followed by "full time". */}
        <abbr title="Full time" className="no-underline">
          {" (FT)"}
        </abbr>
      </p>

      <div className="mt-3 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 sm:gap-6">
        <TeamSide team={home.team} side="home" won={result === "home"} />

        {/* On mobile the points sit level with the logos (56px tall), not the names below. */}
        <div className="flex h-14 items-center gap-2 self-start sm:h-auto sm:gap-3 sm:self-center">
          <ScoreText score={home.score} dimmed={result === "away"} />
          <span aria-hidden="true" className="text-xl text-muted-foreground">
            –
          </span>
          <ScoreText score={away.score} dimmed={result === "home"} />
        </div>

        <TeamSide team={away.team} side="away" won={result === "away"} />
      </div>

      <p className="mt-3 text-center text-sm font-medium">{summary}</p>
      <p className="mt-1 text-center text-sm text-muted-foreground">{venue.name}</p>
    </article>
  );
}
