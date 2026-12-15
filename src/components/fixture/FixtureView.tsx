"use client";

import { useFixture } from "@/hooks/useFixture";
import { ErrorState } from "./ErrorState";
import { MatchList } from "./MatchList";
import { MatchListSkeleton } from "./MatchListSkeleton";

/** Loads the fixture and shows the loading, error or list state (M1, X6, X7). */
export function FixtureView() {
  const { data, isPending, isError, isFetching, refetch } = useFixture();

  if (isPending) return <MatchListSkeleton />;
  if (isError) return <ErrorState onRetry={() => void refetch()} retrying={isFetching} />;

  return <MatchList matches={data.matches} rounds={data.rounds} />;
}
