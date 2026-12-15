"use client";

import { useEffect, useRef, useState } from "react";
import type { Team } from "@/types/fixture";

const LOGO_BASE_URL = "https://react-code-test.s3.ap-southeast-2.amazonaws.com/logos";

export function logoUrl(code: string): string {
  return `${LOGO_BASE_URL}/${code}.svg`;
}

// The logo and the fallback badge share one fixed box, so a failed logo causes no layout
// shift (X5).
const BOX = "flex size-14 shrink-0 items-center justify-center sm:size-16";

/** Team logo from S3 by team code (M4), with a team-code badge if it fails to load (X5). */
export function TeamLogo({ team }: { team: Team }) {
  const [failed, setFailed] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  // An image can fail before React attaches onError (during hydration), so check once on mount.
  useEffect(() => {
    const img = imgRef.current;
    if (img?.complete && img.naturalWidth === 0) setFailed(true);
  }, []);

  if (failed) {
    return (
      <span
        role="img"
        aria-label={`${team.name} logo`}
        className={`${BOX} border border-border bg-secondary text-sm font-bold tracking-tight`}
      >
        {team.code}
      </span>
    );
  }

  return (
    <span className={BOX}>
      {/* A plain img: the logos are small remote SVGs that gain nothing from next/image. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={imgRef}
        src={logoUrl(team.code)}
        alt={`${team.name} logo`}
        width={64}
        height={64}
        loading="lazy"
        className="size-full object-contain"
        onError={() => setFailed(true)}
      />
    </span>
  );
}
