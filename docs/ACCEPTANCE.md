# AFL Fixture Client: Proof of Acceptance

Dec 15, 2026 · @Mojeed

## Purpose and scope

This document defines what must be true for the AFL Fixture Client to count as done, and how each point is checked before submission. It is written before any code, so the AI agent builds against criteria and not against guesses.

- **Source:** Cloud Applications Coding Test, V1-0, 6 March 2026.
- **Deliverable:** a React client (Next.js, TypeScript) that shows the AFL fixture from the provided Fixture API.
- **Covers:** mandatory requirements, stated outcomes, extra credit, edge cases found in the live data.
- **Rule for AI-assisted work:** every criterion below is checked by me, with evidence, not by the agent's own report.

## Data facts and assumptions

The criteria rest on what the live Fixture API returned on 15 December 2026: the 2019 AFL season, 225 entries in two phases.

| Fact | Detail | Why it matters |
| --- | --- | --- |
| Structure | `phases[]` > `rounds[]` > `matches[]` | Matches must be flattened before listing |
| Phases | Home & Away: 23 rounds (`R01`-`R23`, 216 entries). Finals: 4 rounds (`F01`-`F04`, 9 entries) | The round filter must include finals |
| Byes | 18 entries with status `BYE`: one squad, no score, no venue | They are not matches and must never render as one |
| Teams | 18 teams, each with a `code` (for example `PA`, `BL`, `WB`, `GCS`, `FREM`) | The code is used directly in the logo URL |
| Scores | `goals`, `behinds`, `points` per squad | Show points only; the result and margin come from points |
| Date | `utcMatchStart` in UTC; each venue has its own `timeZone` | Local match time depends on the venue |
| Venues | 17 distinct venues | Needed for the venue filter |

Assumptions:

1. Logos load from `https://react-code-test.s3.ap-southeast-2.amazonaws.com/logos/{code}.svg`, as the test states.
2. The endpoint allows browser calls (`access-control-allow-origin: *`, checked 15 December 2026), so the client calls it directly. If that changes, a Next.js server route fetches it instead.
3. The data is a fixed historical season, so no live refresh is required.

## Mandatory acceptance criteria

The client is accepted only if all eight criteria below pass. With no filter applied it must show 207 matches: 198 Home & Away matches plus 9 finals, with the 18 byes excluded.

| ID | Criterion | Verified by |
| --- | --- | --- |
| M1 | **Given** the app loads, **when** the data arrives, **then** a list of all matches from the fixture endpoint is shown, grouped by round, and within each round by date (see L3) | Manual check; count of cards equals 207 |
| M2 | Each match shows its date and time | Visual check against API values |
| M3 | Each match shows both team names | Visual check |
| M4 | Each match shows both team logos, loaded from the S3 URL using the team code | Network tab shows 200 for logo requests; alt text present |
| M5 | Each match shows both scores as total points, the winner is clear (bold, plus a "{team} won by {n} points" row), and draws are handled ("Match drawn", no winner) | Compare three matches with the raw JSON; check the margin |
| M6 | Each match shows its venue name | Visual check |
| M7 | **Given** the list is visible, **when** I choose a round (for example Round 3), **then** only that round's matches are shown | Round 3 shows only its matches; count matches the API |
| M8 | The round filter includes the four finals rounds, and selecting any round can be undone to show all | Select F01 to F04, then clear |

## Outcome criteria

These cover the test's five stated outcomes, plus the visual consistency with Champion Data.

| ID | Criterion | Verified by |
| --- | --- | --- |
| O1 | Functional components only; no class components | Search the codebase for `class ... extends` |
| O2 | TypeScript in strict mode, with no `any`; API types written from the real JSON | `tsc --noEmit` passes; search for `any` |
| O3 | Clear folder structure: `app`, `components`, `lib/api`, `lib/format`, `hooks`, `types`; one component per file | Reviewed against `CLAUDE.md` |
| O4 | Mobile-first: layout is designed at 360px and scales up; no horizontal page scroll; touch targets at least 44px | Browser at 360px, 768px and 1280px |
| O5 | README.md covers setup, run, test, structure, decisions and trade-offs, what I would do with more time, and an honest AI-assisted workflow section | README read by someone who has not seen the code |
| O6 | Visual style follows championdata.com: background gradient `#0a1b23` to `#0c2836`, white text, red accent `#ed1c1a`, square corners, bold uppercase headings, Roboto body | Computed styles checked in the browser (colours, fonts, corners) |
| O7 | Accessible: keyboard navigable, visible focus, text contrast at least 4.5:1, meaningful alt text on logos | Keyboard-only run; contrast checker |
| O8 | Typecheck, lint and tests pass with one command each, and the app deploys to a Vercel preview | Command output; working preview URL |

## Layout reference

The page structure follows the [AFL.com.au fixture page](https://www.afl.com.au/fixture?Competition=1&Season=102&Round=1548); colours, type and corners stay with the Champion Data style in O6. Copy the arrangement, not the AFL brand: no AFL logos, banners or blue.

| ID | Criterion | Verified by |
| --- | --- | --- |
| L1 | A filter bar sits above the list with Team and Venue dropdowns and a row of round selectors (1 to 23, then finals) | Compare with the reference at desktop width |
| L2 | The round selector is one horizontal row, with the selected round clearly marked, and scrolls sideways on mobile | Browser at 360px |
| L3 | Within each round section, matches are grouped under a date heading as "day, month date" (for example "Thursday, March 21") in chronological order | Headings appear once per match day |
| L4 | Each match is a full-width card: home team name and logo on the left, away team logo and name on the right, a centre column for time and score, then a result row ("Richmond won by 33 points"), and the venue in small text underneath | Compare one card with the reference |
| L5 | The match time appears in a small label at the top centre of the card, in the venue's local time, followed by "(FT)" (for example "7:25 PM AEDT (FT)") | Check against `utcMatchStart` and the venue time zone |
| L6 | On mobile, each card stacks cleanly: logos and names stay aligned, nothing overflows, and the card is still one tap target tall enough to read | Browser at 360px and 320px |
| L7 | Completed matches show scores in the centre column, where the reference shows its placeholder (all matches in this data are complete) | Three cards compared with the JSON |

The reference's loading state is a set of grey placeholder blocks the size of a card, which the loading skeletons in X7 should copy.

## Extra credit criteria

Both bonus filters are in scope, and each must work alone and together with the round filter.

| ID | Criterion | Verified by |
| --- | --- | --- |
| E1 | **Given** the list, **when** I choose a venue, **then** only matches at that venue are shown. All 17 venues are selectable | Pick a venue; every card shows it |
| E2 | **When** I choose a team, **then** only matches where that team is home or away are shown. All 18 teams are selectable | Pick a team; every card includes it |
| E3 | Round, team and venue filters combine (all conditions must match) | Round 3 plus one team shows at most one match |
| E4 | A single "clear filters" action resets round, team and venue together | Set all three filters, clear, and all 207 matches return with a clean URL |
| E5 | Selected filters are kept in the URL, so a filtered view can be shared and survives a refresh | Reload and paste the URL into a new tab |

## Edge cases and failure states

These are the cases most likely to be missed by generated code, so each has its own test or manual check.

| ID | Case | Expected behaviour |
| --- | --- | --- |
| X1 | Bye entries (one squad, no score, no venue) | Excluded from the match list; a round with byes still shows only its real matches |
| X2 | Finals rounds (`F01`-`F04`) have a different phase and fewer matches | Listed and filterable like any round, with their round name |
| X3 | Match time zone | Date and time are shown in the venue's local time zone, not the browser's |
| X4 | Drawn match (equal points) | No winner highlighted; the result row reads "Match drawn" (unit test only: the 2019 data has no draws) |
| X5 | A logo fails to load | A fallback (team code in a badge) appears; layout does not shift |
| X6 | The API request fails or times out | A clear error message with a retry action; no blank screen |
| X7 | Slow connection | Loading skeletons shown, not an empty page |
| X8 | A filter combination matches nothing | An empty state explains this and offers "clear filters" |
| X9 | Browser blocks the API (CORS) | Checked 15 December 2026: CORS is open, so no server route is needed. If it is ever blocked, fetch through a Next.js server route instead |
| X10 | Very narrow screen (320px) | Team names wrap or truncate cleanly; scores stay readable |

## Verification checklist and evidence

Tick an item only after I have checked it myself. Attach the evidence named, and keep a short note of anything the agent got wrong and how I corrected it; that becomes the README's AI workflow section.

- [x] M1-M8 pass in the browser, with 207 cards and no byes shown
- [x] E1-E5 pass, including combined filters and URL reload
- [x] X1-X10 each have a unit test or a recorded manual check
- [x] `tsc --noEmit`, lint and the test suite pass with no warnings I cannot explain, and the tests run offline (no network calls, no saved API response)
- [x] 360px, 768px and 1280px screenshots taken
- [x] Keyboard-only run completed; contrast checked
- [x] Vercel preview URL opens and matches local behaviour
- [x] README written and read cold
- [x] I can explain every file and every non-trivial line without asking the agent
- [x] Prompt log kept: what I asked, what I rejected, how I validated it

## Out of scope

These are left out on purpose, and the README should say so.

- Live score updates or polling; the data is a fixed historical season.
- A global state library (the URL and TanStack Query are enough).
- Match detail pages, ladders or player statistics.
- Support for other competitions or seasons.
