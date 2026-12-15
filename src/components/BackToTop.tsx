"use client";

import { ArrowUpIcon } from "@phosphor-icons/react/ssr";
import { useEffect, useState } from "react";

/** How far down the page (px) before the button appears; at the top it has nothing to do. */
export const SHOW_AFTER_PX = 400;

/**
 * A round button fixed near the bottom-right corner that scrolls back to the top from
 * anywhere on the page. 48px, so it is an easy touch target (O4); white icon on the
 * contrast-safe red (O7).
 */
export function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const update = () => setVisible(window.scrollY > SHOW_AFTER_PX);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  if (!visible) return null;

  const scrollToTop = () => {
    const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  };

  return (
    <button
      type="button"
      aria-label="Back to top"
      title="Back to top"
      onClick={scrollToTop}
      className="fixed right-4 bottom-4 z-40 flex size-12 items-center justify-center rounded-full bg-primary-fill text-primary-foreground shadow-lg shadow-black/40 transition-colors hover:bg-primary-fill/85 sm:right-6 sm:bottom-6"
    >
      <ArrowUpIcon aria-hidden="true" weight="bold" className="size-5" />
    </button>
  );
}
