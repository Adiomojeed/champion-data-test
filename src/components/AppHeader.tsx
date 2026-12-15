import Image from "next/image";
import Link from "next/link";

// Site navbar with the Champion Data wordmark (O6). The link is at least 44px tall (O4).
// It stays at the top while the fixture scrolls underneath it.
export function AppHeader() {
  return (
    <header className="sticky top-0 z-40 border-b-2 border-primary bg-ink">
      <nav aria-label="Main" className="mx-auto flex h-16 w-full max-w-5xl items-center px-4">
        <Link href="/" className="inline-flex min-h-11 items-center">
          <Image
            src="/champion-data-logo.jpg"
            alt="Champion Data"
            width={98}
            height={42}
            priority
          />
        </Link>
      </nav>
    </header>
  );
}
