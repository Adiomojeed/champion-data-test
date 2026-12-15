import { ArrowUpIcon } from "@phosphor-icons/react/ssr";

// Site footer: what the page shows and where the data comes from, plus a way back to the
// filters after a long list. Same ink band and red rule as the navbar (O6).
export function AppFooter() {
  return (
    <footer className="mt-10 border-t-2 border-primary bg-ink">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-4 px-4 py-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-1 text-sm text-muted-foreground">
          <p className="font-heading font-bold tracking-wide text-foreground uppercase [font-stretch:125%]">
            {"// AFL Fixture 2019"}
          </p>
          <p>Times are shown in each venue&apos;s local time.</p>
          <p>Fixture data and team logos from the coding test API.</p>
        </div>
        <a
          href="#top"
          className="inline-flex min-h-11 items-center gap-2 self-start text-sm font-bold text-white/80 uppercase hover:text-white sm:self-auto"
        >
          <ArrowUpIcon aria-hidden="true" weight="bold" className="size-4 text-primary" />
          Back to top
        </a>
      </div>
    </footer>
  );
}
