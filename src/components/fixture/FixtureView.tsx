"use client";

import { useFixture } from "@/hooks/useFixture";
import { ErrorState } from "./ErrorState";
import { FilteredFixture } from "./FilteredFixture";
import { MatchListSkeleton } from "./MatchListSkeleton";

/** Loads the fixture and shows the loading, error or filtered list state (M1, X6, X7). */
export function FixtureView() {
  const { data, isPending, isError, isFetching, refetch } = useFixture();

  if (isPending) return <MatchListSkeleton />;
  if (isError) return <ErrorState onRetry={() => void refetch()} retrying={isFetching} />;

  return <FilteredFixture fixture={data} />;
}
