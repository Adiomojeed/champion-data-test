"use client";

import { CaretDownIcon } from "@phosphor-icons/react/ssr";

interface FilterSelectProps {
  /** Accessible name; there is no visible label, so the "All …" option says what it filters. */
  label: string;
  allLabel: string;
  value: string | undefined;
  options: { value: string; label: string }[];
  onChange: (value: string | undefined) => void;
}

/**
 * A native dropdown for the team and venue filters (E1, E2, L1), with the browser's arrow
 * replaced by a caret icon and room for it on the right.
 */
export function FilterSelect({ label, allLabel, value, options, onChange }: FilterSelectProps) {
  return (
    <div className="relative min-w-0 flex-1 sm:w-56 sm:flex-none">
      <select
        aria-label={label}
        value={value ?? ""}
        onChange={(event) => onChange(event.target.value || undefined)}
        className={`h-11 w-full min-w-0 cursor-pointer appearance-none truncate border bg-ink py-0 pr-10 pl-3 text-sm text-foreground outline-none focus:border-primary focus:bg-white/10 focus-visible:outline-none ${
          value ? "border-primary" : "border-input hover:border-white/50"
        }`}
      >
        <option value="">{allLabel}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <CaretDownIcon
        aria-hidden="true"
        weight="bold"
        className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-primary"
      />
    </div>
  );
}
