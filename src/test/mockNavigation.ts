import { useSyncExternalStore } from "react";
import { vi } from "vitest";

// A stand-in for next/navigation in tests: the query string lives in a small store, and
// router.replace updates it, so components re-render the way they do in the browser.
let search = "";
const listeners = new Set<() => void>();

export const navigation = {
  replace: vi.fn((href: string) => {
    search = href.split("?")[1] ?? "";
    listeners.forEach((listener) => listener());
  }),
  setSearch(query: string) {
    search = query.replace(/^\?/, "");
  },
  reset() {
    search = "";
    navigation.replace.mockClear();
  },
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const mockNextNavigation = {
  usePathname: () => "/",
  useRouter: () => ({ replace: navigation.replace }),
  useSearchParams: () =>
    new URLSearchParams(useSyncExternalStore(subscribe, () => search, () => search)),
};
