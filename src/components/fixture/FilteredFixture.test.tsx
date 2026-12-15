import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { navigation } from "@/test/mockNavigation";
import type { Fixture, Match, Round } from "@/types/fixture";
import { FilteredFixture } from "./FilteredFixture";

vi.mock("next/navigation", async () => (await import("@/test/mockNavigation")).mockNextNavigation);

// Hand-written fixture: two rounds plus a final, three teams, two venues.
const MCG = { id: 40, code: "MCG", name: "MCG", timeZone: "Australia/Melbourne" };
const GABBA = { id: 20, code: "GABBA", name: "Gabba", timeZone: "Australia/Brisbane" };
const CARL = { id: 30, code: "CARL", name: "Carlton" };
const RICH = { id: 120, code: "RICH", name: "Richmond" };
const BL = { id: 19, code: "BL", name: "Brisbane Lions" };

const match = (id: number, roundCode: string, home: typeof CARL, away: typeof CARL, venue = MCG): Match => ({
  id,
  roundCode,
  utcStart: `2019-0${id}-10T08:25:00.000Z`,
  home: { team: home, score: { goals: 12, behinds: 6, points: 78 } },
  away: { team: away, score: { goals: 8, behinds: 7, points: 55 } },
  venue,
});

const rounds: Round[] = [
  { id: 3, code: "R03", name: "Round 3", number: 3, phaseName: "Home & Away" },
  { id: 4, code: "R04", name: "Round 4", number: 4, phaseName: "Home & Away" },
  { id: 24, code: "F01", name: "Finals Round 1", number: 24, phaseName: "Finals" },
];

const fixture: Fixture = {
  matches: [
    match(1, "R03", CARL, RICH),
    match(2, "R03", BL, CARL, GABBA),
    match(3, "R04", RICH, BL, GABBA),
    match(4, "F01", RICH, CARL),
  ],
  rounds,
  teams: [BL, CARL, RICH],
  venues: [GABBA, MCG],
};

const cards = () => screen.queryAllByRole("article").map((a) => a.getAttribute("aria-label"));
const count = () => screen.getByText(/^\d+ match(es)? found$/).textContent;

beforeEach(() => {
  navigation.reset();
});

describe("FilteredFixture", () => {
  it("shows every match with no filters, and no clear action (M1)", () => {
    render(<FilteredFixture fixture={fixture} />);
    expect(cards()).toHaveLength(4);
    expect(screen.queryByRole("button", { name: "Clear filters" })).not.toBeInTheDocument();
  });

  it("keeps the match count for screen readers only, not on screen", () => {
    render(<FilteredFixture fixture={fixture} />);
    const status = screen.getByRole("status");
    expect(status).toHaveTextContent("4 matches found");
    expect(status).toHaveClass("sr-only");
  });

  it("puts the clear action on the dropdown row once a filter is set (E4)", async () => {
    render(<FilteredFixture fixture={fixture} />);
    await userEvent.selectOptions(screen.getByLabelText("Venue"), "Gabba");

    const clear = screen.getByRole("button", { name: "Clear filters" });
    expect(clear.parentElement).toContainElement(screen.getByLabelText("Venue"));

    await userEvent.click(clear);
    expect(navigation.replace).toHaveBeenLastCalledWith("/", { scroll: false });
    expect(cards()).toHaveLength(4);
  });

  it("shows only the chosen round, finals included, and All undoes it (M7, M8)", async () => {
    render(<FilteredFixture fixture={fixture} />);

    await userEvent.click(screen.getByRole("button", { name: "Round 3" }));
    expect(cards()).toEqual(["Carlton v Richmond", "Brisbane Lions v Carlton"]);
    expect(screen.getAllByRole("region").map((r) => r.getAttribute("aria-labelledby"))).toEqual(["round-R03"]);

    await userEvent.click(screen.getByRole("button", { name: "Finals Round 1" }));
    expect(cards()).toEqual(["Richmond v Carlton"]);

    await userEvent.click(screen.getByRole("button", { name: "All" }));
    expect(cards()).toHaveLength(4);
  });

  it("filters by team, home or away, from the dropdown (E2)", async () => {
    render(<FilteredFixture fixture={fixture} />);
    await userEvent.selectOptions(screen.getByLabelText("Team"), "Brisbane Lions");
    expect(cards()).toEqual(["Brisbane Lions v Carlton", "Richmond v Brisbane Lions"]);
    expect(count()).toBe("2 matches found");
  });

  it("filters by venue from the dropdown (E1)", async () => {
    render(<FilteredFixture fixture={fixture} />);
    await userEvent.selectOptions(screen.getByLabelText("Venue"), "Gabba");
    expect(cards()).toEqual(["Brisbane Lions v Carlton", "Richmond v Brisbane Lions"]);
  });

  it("gives a dropdown a red border only while its filter is set", async () => {
    render(<FilteredFixture fixture={fixture} />);
    const team = screen.getByLabelText("Team");
    const venue = screen.getByLabelText("Venue");
    expect(team).not.toHaveClass("border-primary");

    await userEvent.selectOptions(team, "Carlton");
    expect(team).toHaveClass("border-primary");
    expect(venue).not.toHaveClass("border-primary");
  });

  it("lists every team and venue in the dropdowns (E1, E2)", () => {
    render(<FilteredFixture fixture={fixture} />);
    const options = (label: string) =>
      within(screen.getByLabelText(label)).getAllByRole("option").map((o) => o.textContent);
    expect(options("Team")).toEqual(["All teams", "Brisbane Lions", "Carlton", "Richmond"]);
    expect(options("Venue")).toEqual(["All venues", "Gabba", "MCG"]);
  });

  it("combines round, team and venue, and writes them to the URL (E3, E5)", async () => {
    render(<FilteredFixture fixture={fixture} />);
    await userEvent.click(screen.getByRole("button", { name: "Round 3" }));
    await userEvent.selectOptions(screen.getByLabelText("Team"), "Carlton");
    await userEvent.selectOptions(screen.getByLabelText("Venue"), "Gabba");

    expect(cards()).toEqual(["Brisbane Lions v Carlton"]);
    expect(count()).toBe("1 match found");
    expect(navigation.replace).toHaveBeenLastCalledWith("/?round=R03&team=CARL&venue=GABBA", {
      scroll: false,
    });
  });

  it("opens with the filters in a shared URL (E5)", () => {
    navigation.setSearch("?round=R04&team=rich");
    render(<FilteredFixture fixture={fixture} />);

    expect(cards()).toEqual(["Richmond v Brisbane Lions"]);
    expect(screen.getByRole("button", { name: "Round 4" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByLabelText("Team")).toHaveValue("RICH");
  });

  it("ignores unknown values in the URL and shows everything", () => {
    navigation.setSearch("?round=R99&venue=NOWHERE");
    render(<FilteredFixture fixture={fixture} />);
    expect(cards()).toHaveLength(4);
  });

  it("shows an empty state that clears every filter (X8, E4)", async () => {
    navigation.setSearch("?round=R04&team=CARL");
    render(<FilteredFixture fixture={fixture} />);

    expect(cards()).toEqual([]);
    expect(count()).toBe("0 matches found");
    expect(screen.getByRole("heading", { name: "No matches found" })).toBeInTheDocument();

    const [, emptyStateClear] = screen.getAllByRole("button", { name: "Clear filters" });
    await userEvent.click(emptyStateClear);

    expect(navigation.replace).toHaveBeenLastCalledWith("/", { scroll: false });
    expect(cards()).toHaveLength(4);
  });
});
