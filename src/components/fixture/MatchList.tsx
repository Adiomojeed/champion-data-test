import { groupMatches } from "@/lib/format/groupMatches";
import type { Match, Round } from "@/types/fixture";
import { MatchCard } from "./MatchCard";

/** Matches in a section per round (M1), under a date heading per match day (L3). */
export function MatchList({ matches, rounds }: { matches: Match[]; rounds: Round[] }) {
  return (
    <div className="flex flex-col gap-8">
      {groupMatches(matches, rounds).map(({ round, days }) => (
        <section key={round.code} aria-labelledby={`round-${round.code}`}>
          <h2 id={`round-${round.code}`} className="border-b-2 border-primary pb-1 text-lg">
            {round.name}
          </h2>
          {days.map((day) => (
            <div key={day.key} className="mt-4">
              <h3 className="mb-2 text-sm text-muted-foreground">
                <span aria-hidden="true">{"// "}</span>
                {day.heading}
              </h3>
              <ul className="flex flex-col gap-2">
                {day.matches.map((match) => (
                  <li key={match.id}>
                    <MatchCard match={match} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}
