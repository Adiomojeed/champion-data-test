// Every function here formats in the VENUE's time zone, never the browser's (X3).
// timeZone is an IANA name from venue.timeZone, for example "Australia/Perth".

function partsOf(utc: string, timeZone: string, options: Intl.DateTimeFormatOptions, locale = "en-US") {
  const parts = new Intl.DateTimeFormat(locale, { timeZone, ...options }).formatToParts(new Date(utc));
  return (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value ?? "";
}

/** Venue-local calendar date as "YYYY-MM-DD", used to group matches by day (L3). */
export function venueDateKey(utc: string, timeZone: string): string {
  const part = partsOf(utc, timeZone, { year: "numeric", month: "2-digit", day: "2-digit" });
  return `${part("year")}-${part("month")}-${part("day")}`;
}

/** Date heading as "day, month date", for example "Thursday, March 21" (L3, M2). */
export function formatDateHeading(utc: string, timeZone: string): string {
  const part = partsOf(utc, timeZone, { weekday: "long", month: "long", day: "numeric" });
  return `${part("weekday")}, ${part("month")} ${part("day")}`;
}

/** Kick-off time with the venue's zone, for example "7:25 pm AEDT" (L5, M2). */
export function formatMatchTime(utc: string, timeZone: string): string {
  return new Intl.DateTimeFormat("en-AU", {
    timeZone,
    hour: "numeric",
    minute: "2-digit",
    timeZoneName: "short",
  }).format(new Date(utc));
}
