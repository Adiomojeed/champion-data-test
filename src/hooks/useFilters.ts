"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  filtersToSearch,
  parseFilters,
  type FilterKey,
  type FixtureFilters,
} from "@/lib/filters/fixtureFilters";
import type { Fixture } from "@/types/fixture";

/**
 * Selected filters live in the URL query string, so a filtered view can be shared and survives
 * a refresh (E5). Changes replace the history entry instead of adding one per click.
 */
export function useFilters(fixture: Fixture) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const filters = parseFilters(searchParams, fixture);

  const apply = (next: FixtureFilters) => {
    router.replace(`${pathname}${filtersToSearch(next)}`, { scroll: false });
  };

  return {
    filters,
    setFilter: (key: FilterKey, value: string | undefined) => apply({ ...filters, [key]: value }),
    clearFilters: () => apply({}),
  };
}
