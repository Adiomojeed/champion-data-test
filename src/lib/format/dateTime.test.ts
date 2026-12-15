import { afterEach, describe, expect, it } from "vitest";
import { formatDateHeading, formatMatchTime, venueDateKey } from "./dateTime";

// Real UTC starts from the 2019 data, with the venue-local date and time the API itself
// gives for each match (date.startDate / date.startTime).
const realMatches = [
  { utc: "2019-03-21T08:25:00.000Z", zone: "Australia/Melbourne", date: "2019-03-21", time: "7:25 pm AEDT", heading: "Thursday, March 21" },
  { utc: "2019-03-23T05:35:00.000Z", zone: "Australia/Adelaide", date: "2019-03-23", time: "4:05 pm ACDT", heading: "Saturday, March 23" },
  { utc: "2019-03-24T07:20:00.000Z", zone: "Australia/Perth", date: "2019-03-24", time: "3:20 pm AWST", heading: "Sunday, March 24" },
  { utc: "2019-04-12T09:50:00.000Z", zone: "Australia/Melbourne", date: "2019-04-12", time: "7:50 pm AEST", heading: "Friday, April 12" },
  { utc: "2019-06-01T09:40:00.000Z", zone: "Australia/Darwin", date: "2019-06-01", time: "7:10 pm ACST", heading: "Saturday, June 1" },
  { utc: "2019-06-02T04:20:00.000Z", zone: "Asia/Shanghai", date: "2019-06-02", time: "12:20 pm GMT+8", heading: "Sunday, June 2" },
];

describe.each(realMatches)("a match at $utc in $zone", ({ utc, zone, date, time, heading }) => {
  it("shows the kick-off time in the venue's zone (L5, X3)", () => {
    expect(formatMatchTime(utc, zone)).toBe(time);
  });

  it("uses the venue-local date for grouping and the heading (L3, M2)", () => {
    expect(venueDateKey(utc, zone)).toBe(date);
    expect(formatDateHeading(utc, zone)).toBe(heading);
  });
});

describe("venue time zone edge cases", () => {
  it("handles daylight saving: the same venue is AEDT in March and AEST in April", () => {
    expect(formatMatchTime("2019-03-21T08:25:00.000Z", "Australia/Melbourne")).toContain("AEDT");
    expect(formatMatchTime("2019-04-12T09:50:00.000Z", "Australia/Melbourne")).toContain("AEST");
  });

  it("puts a match on the venue's calendar day when that differs from the UTC day", () => {
    // Hand-made: 14:30 UTC on 23 March is 1:30 am on 24 March in Melbourne.
    const utc = "2019-03-23T14:30:00.000Z";
    expect(venueDateKey(utc, "Australia/Melbourne")).toBe("2019-03-24");
    expect(formatDateHeading(utc, "Australia/Melbourne")).toBe("Sunday, March 24");
    expect(venueDateKey(utc, "Australia/Perth")).toBe("2019-03-23");
  });
});

describe("independence from the browser's time zone (X3)", () => {
  const originalTz = process.env.TZ;
  afterEach(() => {
    process.env.TZ = originalTz;
  });

  it("gives the same output whatever zone the machine is set to", () => {
    const utc = "2019-03-21T08:25:00.000Z";
    const results = ["America/New_York", "Europe/London", "Australia/Perth"].map((zone) => {
      process.env.TZ = zone;
      return {
        localHour: new Date(utc).getHours(),
        time: formatMatchTime(utc, "Australia/Melbourne"),
        heading: formatDateHeading(utc, "Australia/Melbourne"),
      };
    });

    // The machine's zone really did change (the plain Date hour differs)...
    expect(new Set(results.map((r) => r.localHour)).size).toBe(3);
    // ...but the venue-zone output did not.
    expect(results.map((r) => r.time)).toEqual(Array(3).fill("7:25 pm AEDT"));
    expect(results.map((r) => r.heading)).toEqual(Array(3).fill("Thursday, March 21"));
  });
});
