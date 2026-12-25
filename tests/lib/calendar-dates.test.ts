// @vitest-environment node
/**
 * The date arithmetic under Calendar, as pure functions. A day is `yyyy-mm-dd`, read as a calendar
 * date and never as an instant, so none of these depends on the machine's time zone.
 */
import { describe, expect, it } from "vitest";

import {
  addDays,
  addMonths,
  clampDay,
  daysInMonth,
  endOfWeek,
  isIsoDate,
  localeWeekStart,
  monthOf,
  monthWeeks,
  shiftMonths,
  startOfWeek,
  todayIso,
  weekdayOf,
} from "../../src/lib/calendar-dates";

describe("isIsoDate", () => {
  it("accepts a real day and refuses what only looks like one", () => {
    expect(isIsoDate("2026-12-16")).toBe(true);
    expect(isIsoDate("2028-02-29")).toBe(true);
    expect(isIsoDate("2026-02-29")).toBe(false);
    expect(isIsoDate("2026-13-01")).toBe(false);
    expect(isIsoDate("2026-12-32")).toBe(false);
    expect(isIsoDate("2026-1-5")).toBe(false);
    expect(isIsoDate("12/16/2026")).toBe(false);
    expect(isIsoDate("")).toBe(false);
    expect(isIsoDate(undefined)).toBe(false);
  });
});

describe("moving by days and months", () => {
  it("crosses month and year boundaries in both directions", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2027-01-01", -1)).toBe("2026-12-31");
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
    expect(addDays("2028-03-01", -1)).toBe("2028-02-29");
    expect(addDays("2026-12-16", 7)).toBe("2026-12-23");
  });

  it("moves a month, with the year", () => {
    expect(addMonths("2026-12", 1)).toBe("2027-01");
    expect(addMonths("2026-01", -1)).toBe("2025-12");
    expect(addMonths("2026-12", 12)).toBe("2027-12");
  });

  it("keeps the day of the month when the target has it, and the last day when it does not", () => {
    expect(shiftMonths("2026-12-16", 1)).toBe("2027-01-16");
    expect(shiftMonths("2026-01-31", 1)).toBe("2026-02-28");
    expect(shiftMonths("2028-01-31", 1)).toBe("2028-02-29");
    expect(shiftMonths("2026-03-31", -1)).toBe("2026-02-28");
    expect(shiftMonths("2026-12-16", -12)).toBe("2025-12-16");
  });

  it("counts the days of a month, leap years included", () => {
    expect(daysInMonth("2026-12")).toBe(31);
    expect(daysInMonth("2026-02")).toBe(28);
    expect(daysInMonth("2028-02")).toBe(29);
    expect(daysInMonth("2100-02")).toBe(28);
  });

  it("holds a day inside its limits, either of which may be missing", () => {
    expect(clampDay("2026-12-01", "2026-12-10", "2026-12-20")).toBe("2026-12-10");
    expect(clampDay("2026-12-30", "2026-12-10", "2026-12-20")).toBe("2026-12-20");
    expect(clampDay("2026-12-15", "2026-12-10", "2026-12-20")).toBe("2026-12-15");
    expect(clampDay("2026-12-01", undefined, "2026-12-20")).toBe("2026-12-01");
    expect(monthOf("2026-12-16")).toBe("2026-12");
  });
});

describe("weeks", () => {
  it("knows the weekday of a day", () => {
    expect(weekdayOf("2026-12-16")).toBe(3); // a Wednesday
    expect(weekdayOf("2023-01-01")).toBe(0);
  });

  it("finds the start and the end of a week for either first day", () => {
    // Wednesday 16 December 2026.
    expect(startOfWeek("2026-12-16", 0)).toBe("2026-12-13");
    expect(endOfWeek("2026-12-16", 0)).toBe("2026-12-19");
    expect(startOfWeek("2026-12-16", 1)).toBe("2026-12-14");
    expect(endOfWeek("2026-12-16", 1)).toBe("2026-12-20");
    // A day that starts its own week.
    expect(startOfWeek("2026-12-13", 0)).toBe("2026-12-13");
    expect(startOfWeek("2026-12-13", 1)).toBe("2026-12-07");
  });

  it("lays a month out in weeks of seven, with null outside the month", () => {
    // 1 December 2026 is a Tuesday.
    const sunday = monthWeeks("2026-12", 0);
    expect(sunday).toHaveLength(5);
    expect(sunday.every((week) => week.length === 7)).toBe(true);
    expect(sunday[0]).toEqual([
      null,
      null,
      "2026-12-01",
      "2026-12-02",
      "2026-12-03",
      "2026-12-04",
      "2026-12-05",
    ]);
    expect(sunday[4]!.slice(-3)).toEqual(["2026-12-31", null, null]);
    expect(sunday.flat().filter(Boolean)).toHaveLength(31);

    const monday = monthWeeks("2026-12", 1);
    expect(monday[0]!.slice(0, 2)).toEqual([null, "2026-12-01"]);
  });

  it("needs six weeks for a month that starts late and runs long", () => {
    // 1 August 2026 is a Saturday, and August has 31 days.
    expect(monthWeeks("2026-08", 0)).toHaveLength(6);
  });

  it("needs only four for a February that starts on the first day of the week", () => {
    // 1 February 2026 is a Sunday, and it has 28 days.
    expect(monthWeeks("2026-02", 0)).toHaveLength(4);
  });
});

describe("today and the locale", () => {
  it("writes today from the local date, not the UTC one", () => {
    expect(todayIso(new Date(2026, 11, 16, 23, 59))).toBe("2026-12-16");
    expect(todayIso(new Date(2026, 0, 1, 0, 0))).toBe("2026-01-01");
  });

  it("starts the week where the locale does", () => {
    expect(localeWeekStart("en-US")).toBe(0);
    expect(localeWeekStart("de-DE")).toBe(1);
    expect(localeWeekStart("not a locale")).toBe(0);
  });
});
