# AFL Fixture Client

A mobile-first React client that shows the AFL fixture from a provided API.
Acceptance criteria live in docs/ACCEPTANCE.md. Every change must map to a criterion ID (M, O, E, L, X).

## Stack
- Next.js (App Router), TypeScript in strict mode, Tailwind CSS, shadcn/ui, TanStack Query
- Functional components only. No `any`. No new dependencies without asking me first.
- Deployed on Vercel.

## Folder structure
src/app                 routes and layout
src/components/fixture  MatchCard, MatchList, RoundSelector, Filters, states
src/components/ui       shadcn components
src/lib/api             typed fetch and the normaliser
src/lib/format          date, time zone and score formatting
src/hooks               data and filter hooks
src/types               API and domain types
One component per file. Keep files small. Tests sit next to the code they test.

## Data (verified against the live API)
Endpoint: https://0p0s8y841d.execute-api.ap-southeast-2.amazonaws.com/test/react-code-test/fixture
- Shape: phases[] > rounds[] > matches[]. 2019 AFL season.
- Phases: Home & Away (R01-R23) and Finals (F01-F04). The round filter must include finals.
- Byes: 18 entries with status BYE. They have ONE squad, no score and no venue. Never render them as matches.
  Unfiltered, the list must show 207 matches (198 Home & Away plus 9 finals).
- Match fields: squads.home / squads.away { code, name, score { goals, behinds, points } }, date.utcMatchStart, venue { name, timeZone }.
- Show each team's score as total points only (for example "64"), not goals and behinds.
  The winner is decided on points and shown bold. Handle draws (no winner highlighted).
- Show times in the VENUE time zone (venue.timeZone), not the browser's.
- Logo URL: https://react-code-test.s3.ap-southeast-2.amazonaws.com/logos/{code}.svg  (code = squad code, for example PA, BL, WB, GCS, FREM).
  Provide alt text and a fallback badge (team code) if the logo fails.
- CORS is open (access-control-allow-origin: *, checked 15 Dec 2026), so the browser calls the API directly.
  If that ever changes, fetch it in a Next.js server route and call that route instead.
- Write types from the real JSON. Do not guess fields.

## Design (Champion Data style, from championdata.com)
- Background: linear-gradient(270deg, #0a1b23, #0c2836). Text: white.
- Accent: #ed1c1a (buttons, selected states, 2px dividers). Square corners (border-radius 0).
- Headings: bold, uppercase, extended sans (Archivo at expanded width as a stand-in for their licensed font). Body: Roboto.
- Section labels may use a "//" prefix, as on the Champion Data site.
- Navbar: the Champion Data logo (public/champion-data-logo.jpg) on the left, linking home.
- Do not use AFL.com.au branding: no AFL logos, banners or blue.

## Layout (arrangement taken from afl.com.au/fixture)
- Filter bar on top: Team and Venue dropdowns, then one row of round selectors (1-23, then finals). The row scrolls sideways on mobile.
- Matches grouped by round (a section per round, titled with the round name from the API, for example "Round 3" or "Finals Round 1"),
  and inside each round section under a date heading as "day, month date" (for example "Thursday, March 21"), in date order.
  When one round is selected, show just that round's section.
- Match card, full width: home name + logo on the left, away logo + name on the right,
  time label at top centre followed by "(FT)" (for example "7:25 PM AEDT (FT)"), points in the centre column,
  then a result row ("Richmond won by 33 points", "1 point" when singular, "Match drawn" for a draw),
  then the venue in small text underneath.
- Loading state: grey placeholder blocks the size of a card.
- Mobile-first: design at 360px, then scale up. No horizontal page scroll. Touch targets at least 44px.

## Filters
Round, team and venue combine (all must match). Selected filters live in the URL query string.
Show a clear-filters action, an empty state and an error state with retry. The match count is not shown on screen
(it is announced to screen readers only).

## Workflow rules
1. Plan first, then wait for my approval before writing code.
2. Make small changes, one criterion group at a time. Tell me which IDs each change covers.
3. Add tests with each change (normaliser including byes and finals, filters, MatchCard).
   Tests must run offline: mock fetch and use small hand-written data. No network calls in tests,
   and no saved copy of the API response in the repo.
4. Run typecheck, lint and tests before saying a step is done. Report what is NOT covered.
5. Keep it simple. No global state library. No abstraction without a second use.
6. Never invent data or claim something works without running it.
