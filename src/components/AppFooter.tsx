// Site footer: what the page shows and where the data comes from. Same ink band and red rule
// as the navbar (O6). Getting back to the top is the floating BackToTop button.
export function AppFooter() {
  return (
    <footer className="mt-10 border-t-2 border-primary bg-ink">
      <div className="mx-auto w-full max-w-5xl px-4 py-6">
        <div className="flex flex-col gap-1 text-sm text-muted-foreground">
          <p className="font-heading font-bold tracking-wide text-foreground uppercase [font-stretch:125%]">
            {"// AFL Fixture 2019"}
          </p>
          <p>Times are shown in each venue&apos;s local time.</p>
          <p>Fixture data and team logos from the coding test API.</p>
        </div>
      </div>
    </footer>
  );
}
