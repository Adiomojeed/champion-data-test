import type { ApiFixture } from "@/types/api";

export const FIXTURE_URL =
  "https://0p0s8y841d.execute-api.ap-southeast-2.amazonaws.com/test/react-code-test/fixture";

// X9: the API answers browser requests with `access-control-allow-origin: *` (checked on
// 15 Dec 2026, including the OPTIONS preflight), so the client calls it directly and no
// Next.js server route is needed.
export async function fetchFixture(signal?: AbortSignal): Promise<ApiFixture> {
  const response = await fetch(FIXTURE_URL, { signal });
  if (!response.ok) {
    throw new Error(`Fixture request failed with status ${response.status}`);
  }
  // The body is trusted to match ApiFixture; it is not validated at runtime.
  return (await response.json()) as ApiFixture;
}
