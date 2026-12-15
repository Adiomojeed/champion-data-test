import { afterEach, describe, expect, it, vi } from "vitest";
import { FIXTURE_URL, fetchFixture } from "./fetchFixture";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("fetchFixture", () => {
  it("requests the fixture endpoint and returns the JSON body", async () => {
    const body = { phases: [] };
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify(body), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    await expect(fetchFixture()).resolves.toEqual(body);
    expect(fetchMock).toHaveBeenCalledWith(FIXTURE_URL, { signal: undefined });
  });

  it("throws when the API answers with an error status (X6)", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("", { status: 502 })));

    await expect(fetchFixture()).rejects.toThrow("Fixture request failed with status 502");
  });

  it("passes the abort signal through, so a slow request can be cancelled", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    const controller = new AbortController();

    await fetchFixture(controller.signal);

    expect(fetchMock).toHaveBeenCalledWith(FIXTURE_URL, { signal: controller.signal });
  });
});
