import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { FIXTURE_TIMEOUT_MS } from "@/hooks/useFixture";
import type { ApiFixture } from "@/types/api";
import { FixtureView } from "./FixtureView";

vi.mock("next/navigation", async () => (await import("@/test/mockNavigation")).mockNextNavigation);

// A hand-written API response: one round with a played match and a bye.
const apiResponse: ApiFixture = {
  competitionCode: "TEST",
  competitionId: 1,
  competitionName: "Test season",
  competitionType: "Premiership",
  startDate: "2019-03-21",
  endDate: "2019-03-21",
  startYear: 2019,
  endYear: 2019,
  firstMatchStart: "2019-03-21T08:25:00.000Z",
  seasonId: 2019,
  phases: [
    {
      id: 1,
      code: "HA",
      name: "Home & Away",
      rounds: [
        {
          id: 1,
          code: "R01",
          name: "Round 1",
          number: 1,
          phaseNumber: 1,
          matches: [
            {
              id: 1,
              roundOrder: 1,
              squads: {
                home: { id: 30, code: "CARL", name: "Carlton", score: { goals: 9, behinds: 10, points: 64 } },
                away: { id: 120, code: "RICH", name: "Richmond", score: { goals: 14, behinds: 13, points: 97 } },
              },
              date: { startDate: "2019-03-21", startTime: "19:25:00", utcMatchStart: "2019-03-21T08:25:00.000Z" },
              status: { id: 22, code: "COMP", name: "Complete", typeId: 4, typeName: "Complete" },
              type: { id: 1, code: "REG", name: "Regular Season" },
              venue: { id: 40, code: "MCG", name: "MCG", timeZone: "Australia/Melbourne" },
            },
            {
              id: 2,
              roundOrder: 9,
              squads: { home: { id: 80, code: "HAW", name: "Hawthorn" } },
              status: { id: 24, code: "BYE", name: "Bye", typeId: 1, typeName: "Unscheduled" },
              type: { id: 2, code: "BYE", name: "Bye" },
            },
          ],
        },
      ],
    },
  ],
};

const ok = () => Promise.resolve(new Response(JSON.stringify(apiResponse), { status: 200 }));

function renderView() {
  // No automatic retries in tests, so a failure shows the error state straight away.
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <FixtureView />
    </QueryClientProvider>,
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe("FixtureView", () => {
  it("shows card-sized placeholders while loading (X7)", () => {
    vi.stubGlobal("fetch", vi.fn(() => new Promise(() => {})));
    renderView();

    expect(screen.getByRole("status", { name: "Loading fixture" })).toBeInTheDocument();
    expect(screen.getAllByTestId("match-card-skeleton").length).toBeGreaterThan(0);
  });

  it("shows the matches once loaded, without the bye (M1, X1)", async () => {
    vi.stubGlobal("fetch", vi.fn(ok));
    renderView();

    expect(await screen.findByRole("article", { name: "Carlton v Richmond" })).toBeInTheDocument();
    expect(screen.getAllByRole("article")).toHaveLength(1);
    expect(screen.queryByText("Hawthorn")).not.toBeInTheDocument();
    expect(screen.queryByRole("status", { name: "Loading fixture" })).not.toBeInTheDocument();
    expect(screen.getByText("1 match found")).toBeInTheDocument();
  });

  it("shows an error with a retry that loads the fixture (X6)", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response("", { status: 503 }))
      .mockImplementation(ok);
    vi.stubGlobal("fetch", fetchMock);
    renderView();

    expect(await screen.findByRole("alert")).toHaveTextContent("Couldn't load the fixture");

    await userEvent.click(screen.getByRole("button", { name: "Try again" }));

    expect(await screen.findByRole("article", { name: "Carlton v Richmond" })).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("gives up on a request that hangs and shows the error (X6)", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    // A request that never answers, but stops when its signal aborts, like real fetch.
    const hanging = vi.fn(
      (_url: string, init?: RequestInit) =>
        new Promise<Response>((_, reject) => {
          init?.signal?.addEventListener("abort", () => reject(init.signal?.reason));
        }),
    );
    vi.stubGlobal("fetch", hanging);
    renderView();

    expect(screen.getByRole("status", { name: "Loading fixture" })).toBeInTheDocument();
    await act(() => vi.advanceTimersByTimeAsync(FIXTURE_TIMEOUT_MS));

    expect(await screen.findByRole("alert")).toBeInTheDocument();
  });
});
