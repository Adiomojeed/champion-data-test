# AFL Fixture 2019

A mobile-first React client that shows the 2019 AFL fixture from the coding test's Fixture API,
styled after championdata.com. Built with Next.js (App Router), TypeScript, Tailwind CSS and
TanStack Query.

**Live site:** https://champion-data-test.vercel.app

- Every match from the API, grouped by round and then by date, with byes left out (207 matches).
- Team, venue and round filters (finals included) that combine and are kept in the URL.
- Times shown in each venue's own time zone, not the browser's.
- Loading, error (with retry), empty and logo-fallback states.

What "done" means is written down in [docs/ACCEPTANCE.md](docs/ACCEPTANCE.md). Each criterion
has an ID (M = mandatory, O = outcome, L = layout, E = extra credit, X = edge case), and the
commits say which IDs they cover.

## Setup

You need Node.js 22 or newer and npm.

```bash
npm install
```

No environment variables or API keys are needed. The browser calls the public Fixture API
directly.

## Run

```bash
npm run dev
```

Then open http://localhost:3000. For a production build:

```bash
npm run build
```

```bash
npm start
```

## Test and check

Each check is one command:

```bash
npm run typecheck
```

```bash
npm run lint
```

```bash
npm test
```

`npm test` runs 96 tests in 16 files with Vitest and Testing Library. They run fully offline:
`fetch` and Next's router are mocked, and the data is small and hand-written in each test.
There is no saved copy of the API response in the repo. Use `npm run test:watch` while
working.

The tests cover the normaliser (byes, finals, ordering), venue time zones (including daylight
saving and the Shanghai match, and they give the same result whatever time zone the machine is
in), scores and margins (including a draw, which the 2019 data does not have), date grouping,
the filters and their URL format, the match card, the round selector, and the loading, error,
retry and timeout states.

## Project structure

```
src/
  app/                    layout, page, providers (TanStack Query), global theme CSS
  components/             AppHeader, AppFooter, BackToTop
  components/fixture/     MatchCard, TeamSide, TeamLogo, ScoreText, MatchList, Filters,
                          FilterSelect, RoundSelector, FilteredFixture, FixtureView,
                          loading, error and empty states
  components/ui/          shadcn Button
  hooks/                  useFixture (data), useFilters (filters in the URL)
  lib/api/                typed fetch and the normaliser (API shape -> app shape)
  lib/filters/            parse, apply and serialise filters
  lib/format/             venue time zone dates, scores and results, grouping by round and day
  types/                  api.ts (the raw JSON) and fixture.ts (what the UI uses)
  test/                   a small next/navigation stand-in for tests
docs/ACCEPTANCE.md        acceptance criteria
```

One component per file, and tests sit next to the code they test.

## How it works

1. `fetchFixture` loads the API once. TanStack Query caches it for the session (the data is a
   finished season, so it never needs refreshing). The request times out after 10 seconds and
   is retried once automatically before the error state offers a manual retry.
2. `normaliseFixture` flattens `phases > rounds > matches`, drops the 18 byes (one squad, no
   score, no venue), and builds sorted lists of rounds, teams and venues from the data.
3. `useFilters` reads `?round=&team=&venue=` from the URL. Values the fixture does not have are
   ignored, so a mistyped link shows every match instead of an empty page.
4. `groupMatches` groups the filtered matches by round, then by day in the venue's own time
   zone, so a late game in Perth sits under the right date.

## Decisions and trade-offs

- **The browser calls the API directly.** On 15 December 2026 the endpoint sent
  `access-control-allow-origin: *`, so no server route was needed. If that changes, the fix is a
  Next.js route that fetches the data on the server, with the client calling that route.
- **Types come from the real JSON.** A bye is its own type with no away team, date or venue,
  so TypeScript will not let code treat it as a match.
- **Time zones use the built-in `Intl` API**, with no date library. Short zone names such as
  "AEDT" come from the browser, so they can differ slightly between browsers.
- **Filters live in the URL**, not in a state library. A filtered view can be shared and
  survives a refresh, and there is no global state to manage.
- **Native `<select>` elements** for team and venue. They are accessible and use the phone's
  own picker, at the cost of an open list that can't be styled.
- **The match count is not shown on screen**, to keep the filter bar clean. Screen readers
  still hear it announced on every filter change. Clear filters appears once any filter is set.
- **A slightly darker red behind white text.** The brand red `#ed1c1a` gives 4.39:1 with white
  text, just under the 4.5:1 in O7. Filled buttons and the selected round use `#e31a18`
  (4.74:1). Borders, dividers and icons keep `#ed1c1a`.
- **The round row scrolls sideways** on phones and tablets with its scrollbar hidden. On wide
  screens all 27 rounds fit on one line.
- **shadcn/ui** is used only for its Button. Everything else is small and written for this
  page, to keep the dependency list short.

## Known gaps

- Only tested in Chromium. Safari and Firefox, including how they name time zones, are not
  checked.
- Getting past the round row by keyboard takes 28 Tab presses. Moving between rounds with the
  arrow keys would fix this.

## Out of scope

Left out on purpose:

- Live score updates or polling. The data is a finished season (see "With more time" for how a
  server route would support live data).
- A global state library. The URL and TanStack Query are enough.
- Match detail pages, ladders or player statistics.
- Other competitions or seasons.

## With more time

- Fetch the fixture on the server and render the first page of matches into the HTML, so the
  list appears without waiting for JavaScript.
- For live data: a Next.js server route that fetches, removes byes and caches the fixture for
  about 30 seconds, with the client polling it only while a match is in progress. One cache
  serves every visitor, phones download less, and the UI is shielded from API changes.
- End-to-end tests (Playwright) for the main flows, run in Chromium, WebKit and Firefox, plus
  an automated accessibility check (axe).
- A CI workflow that runs typecheck, lint, tests and the build on every pull request.

## AI-assisted workflow

This project was built with Claude Code (an AI coding agent) working in the repository, with me
directing and checking each step. This is how it worked in practice:

- **Rules first.** Before any code, I wrote `CLAUDE.md` (stack, verified data facts, design
  and layout rules, workflow rules) and `docs/ACCEPTANCE.md` (criteria with IDs and how each is
  checked). The agent proposed an 8-step plan mapped to those IDs, and nothing was built until I
  approved it.
- **Small steps, each checked.** Each step ended with typecheck, lint and tests run by the
  agent, plus a check in a real browser against the live API (card counts, per-round counts,
  time zones, filters, widths from 320px to 1280px). Each report had to say what was not
  covered. I reviewed the result before asking for a commit.
- **Where I corrected it:**
  - Setting up shadcn added packages I had not approved and replaced the theme. I stopped it,
    then allowed shadcn, and the theme was rewritten by hand.
  - It first saved the API response into the repo for tests, then switched to tests that
    needed the network. I asked for neither; the tests now use small hand-written data and run
    offline.
  - Several design changes came from reviewing the running page: points only, date heading
    format, "(FT)" and the result row, the filter bar styling, the sticky navbar, footer and
    back-to-top button.
  - One attempt to keep team names on one line changed the card layout more than I wanted,
    and I had it reverted.
- **What the agent caught itself:** a type bug where TypeScript could not tell a bye from a
  match, the Next.js build needing a Suspense boundary for the URL filters, and the brand red
  falling just short of the contrast target.

All behaviour was checked by running it, not taken from the agent's own description.

## Deploy

Live at https://champion-data-test.vercel.app.

The Vercel project is connected to this GitHub repository: every push to `main` deploys to
production, and other branches get preview deployments. It uses Vercel's default Next.js
settings and needs no environment variables.
