import { Button } from "@/components/ui/button";

/** Shown when the fixture request fails or times out, with a way to try again (X6). */
export function ErrorState({ onRetry, retrying }: { onRetry: () => void; retrying: boolean }) {
  return (
    <div role="alert" className="border border-border bg-card px-4 py-8 text-center">
      <h2 className="text-lg">{"Couldn't load the fixture"}</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        The fixture service did not respond. Check your connection and try again.
      </p>
      <Button onClick={onRetry} disabled={retrying} className="mt-4 h-11 px-6 text-sm font-bold uppercase">
        {retrying ? "Retrying…" : "Try again"}
      </Button>
    </div>
  );
}
