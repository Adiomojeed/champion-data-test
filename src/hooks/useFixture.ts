"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchFixture } from "@/lib/api/fetchFixture";
import { normaliseFixture } from "@/lib/api/normaliseFixture";

export const FIXTURE_TIMEOUT_MS = 10_000;

/** Aborts when the query is cancelled, or after `ms` so a hung request becomes an error (X6). */
function signalWithTimeout(querySignal: AbortSignal, ms: number) {
  const controller = new AbortController();
  const timer = setTimeout(
    () => controller.abort(new DOMException("The fixture request timed out", "TimeoutError")),
    ms,
  );
  const signal = AbortSignal.any([querySignal, controller.signal]);
  return { signal, clear: () => clearTimeout(timer) };
}

/** Loads the fixture once and returns it normalised: played matches only, byes dropped. */
export function useFixture() {
  return useQuery({
    queryKey: ["fixture"],
    queryFn: async ({ signal: querySignal }) => {
      const { signal, clear } = signalWithTimeout(querySignal, FIXTURE_TIMEOUT_MS);
      try {
        return normaliseFixture(await fetchFixture(signal));
      } finally {
        clear();
      }
    },
  });
}
