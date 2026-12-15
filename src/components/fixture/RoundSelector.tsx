"use client";

import { useEffect, useRef } from "react";
import type { Round } from "@/types/fixture";

/** Short button label: "R03" becomes "3", "F01" becomes "F1". */
export function roundLabel(code: string): string {
  const number = Number(code.slice(1));
  return code.startsWith("F") ? `F${number}` : String(number);
}

interface RoundSelectorProps {
  rounds: Round[];
  selected: string | undefined;
  onSelect: (code: string | undefined) => void;
}

// Each button is 44px tall and at least 44px wide on touch screens (O4). On large screens the
// buttons share the row so all 27 rounds fit without scrolling.
const BUTTON =
  "group flex h-11 min-w-11 shrink-0 cursor-pointer items-center justify-center text-sm font-bold tabular-nums lg:min-w-0 lg:flex-1";
// Unselected rounds are plain text; the selected one sits in a red circle (round shapes are kept
// to markers like this and the back-to-top button; everything else is square).
const CIRCLE = "flex size-9 items-center justify-center rounded-full transition-colors lg:size-8";
// "All" is three letters, so its circle stretches into a pill with padding either side.
const ALL_PILL = "flex h-9 items-center justify-center rounded-full px-3.5 transition-colors lg:h-8";
const SELECTED = "bg-primary-fill text-primary-foreground";
const UNSELECTED = "text-white/80 group-hover:bg-white/10 group-hover:text-white";

/**
 * One row of round buttons, 1 to 23 then the four finals (L1, M8). It scrolls sideways
 * without a visible scrollbar (L2), and the selected round is marked with a circle and with
 * aria-pressed.
 */
export function RoundSelector({ rounds, selected, onSelect }: RoundSelectorProps) {
  const selectedRef = useRef<HTMLButtonElement>(null);

  // Bring the selected round into view, for example when a shared link opens on Round 20.
  useEffect(() => {
    selectedRef.current?.scrollIntoView?.({ block: "nearest", inline: "center" });
  }, [selected]);

  const circle = (isSelected: boolean, shape = CIRCLE) =>
    `${shape} ${isSelected ? SELECTED : UNSELECTED}`;

  return (
    <div role="group" aria-label="Round" className="scrollbar-none overflow-x-auto">
      <div className="flex w-max lg:w-full">
        <button
          type="button"
          aria-pressed={!selected}
          ref={!selected ? selectedRef : undefined}
          onClick={() => onSelect(undefined)}
          className={`${BUTTON} uppercase lg:flex-none`}
        >
          <span className={circle(!selected, ALL_PILL)}>All</span>
        </button>
        {rounds.map((round) => {
          const isSelected = round.code === selected;
          return (
            <button
              key={round.code}
              type="button"
              aria-pressed={isSelected}
              aria-label={round.name}
              title={round.name}
              ref={isSelected ? selectedRef : undefined}
              onClick={() => onSelect(round.code)}
              className={BUTTON}
            >
              <span className={circle(isSelected)}>{roundLabel(round.code)}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
