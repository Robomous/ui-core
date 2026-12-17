/**
 * The date arithmetic `Calendar` stands on, with no React and no `"use client"`, so a router or a
 * loader can validate the same values. A day is an ISO date, `yyyy-mm-dd`; a month is `yyyy-mm`.
 * Both sort as strings, so comparing two days is comparing two strings. Every function reads a day
 * as a calendar date, never as an instant: it computes in UTC and never meets a time zone.
 */

/** A calendar day as `yyyy-mm-dd`, the shape `<input type="date">` and `FilterBar` store. */
type IsoDate = string;

/** A calendar month as `yyyy-mm`. */
type IsoMonth = string;

/** `0` is Sunday, `6` is Saturday. */
type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

const DAY = /^(\d{4})-(\d{2})-(\d{2})$/;
const MONTH = /^(\d{4})-(\d{2})$/;

const pad = (value: number, length: number) => String(value).padStart(length, "0");

function utc(year: number, month: number, day: number): Date {
  const date = new Date(0);
  // `Date.UTC` maps years 0–99 to 1900–1999; `setUTCFullYear` does not.
  date.setUTCFullYear(year, month - 1, day);
  return date;
}

/** A day as a UTC `Date` at midnight, or `undefined` when it is not a real day (`2026-02-30`). */
function parseDay(value: string | null | undefined): Date | undefined {
  const match = value ? DAY.exec(value) : null;
  if (!match) {
    return undefined;
  }
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])] as const;
  const date = utc(year, month, day);
  return date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
    ? date
    : undefined;
}

/** Whether `value` is a real `yyyy-mm-dd` day. */
function isIsoDate(value: string | null | undefined): value is IsoDate {
  return parseDay(value) !== undefined;
}

/** A UTC `Date` as `yyyy-mm-dd`. */
function formatDay(date: Date): IsoDate {
  return `${pad(date.getUTCFullYear(), 4)}-${pad(date.getUTCMonth() + 1, 2)}-${pad(date.getUTCDate(), 2)}`;
}

/** The month a day is in. */
function monthOf(day: IsoDate): IsoMonth {
  return day.slice(0, 7);
}

/** A month as the UTC `Date` of its first day, or `undefined` when it is not a real month. */
function parseMonth(value: string | null | undefined): Date | undefined {
  const match = value ? MONTH.exec(value) : null;
  if (!match) {
    return undefined;
  }
  const [year, month] = [Number(match[1]), Number(match[2])] as const;
  return month >= 1 && month <= 12 ? utc(year, month, 1) : undefined;
}

/** `day` moved by `days`, which may be negative. */
function addDays(day: IsoDate, days: number): IsoDate {
  const date = parseDay(day) ?? new Date(NaN);
  date.setUTCDate(date.getUTCDate() + days);
  return formatDay(date);
}

/** `month` moved by `months`, which may be negative. */
function addMonths(month: IsoMonth, months: number): IsoMonth {
  const date = parseMonth(month) ?? new Date(NaN);
  date.setUTCMonth(date.getUTCMonth() + months);
  return formatDay(date).slice(0, 7);
}

/**
 * `day` moved by `months`, keeping its day of the month when the target has it and the last day
 * when it does not: one month after 31 January is 28 (or 29) February, as Page Down in a calendar
 * expects.
 */
function shiftMonths(day: IsoDate, months: number): IsoDate {
  const target = addMonths(monthOf(day), months);
  return `${target}-${pad(Math.min(Number(day.slice(8)), daysInMonth(target)), 2)}`;
}

/** How many days `month` has. */
function daysInMonth(month: IsoMonth): number {
  const date = parseMonth(month) ?? new Date(NaN);
  date.setUTCMonth(date.getUTCMonth() + 1, 0);
  return date.getUTCDate();
}

/** The day of the week of `day`. */
function weekdayOf(day: IsoDate): Weekday {
  return (parseDay(day)?.getUTCDay() ?? 0) as Weekday;
}

/** The first day of the week that holds `day`, for a week that starts on `weekStartsOn`. */
function startOfWeek(day: IsoDate, weekStartsOn: Weekday): IsoDate {
  return addDays(day, -((weekdayOf(day) - weekStartsOn + 7) % 7));
}

/** The last day of the week that holds `day`. */
function endOfWeek(day: IsoDate, weekStartsOn: Weekday): IsoDate {
  return addDays(startOfWeek(day, weekStartsOn), 6);
}

/**
 * The weeks that show `month`, each seven long and starting on `weekStartsOn`. A day outside the
 * month is `null`, so the grid keeps its shape without offering a day that belongs to another.
 */
function monthWeeks(month: IsoMonth, weekStartsOn: Weekday): Array<Array<IsoDate | null>> {
  const first = `${month}-01`;
  const lead = (weekdayOf(first) - weekStartsOn + 7) % 7;
  const total = daysInMonth(month);
  const cells: Array<IsoDate | null> = [
    ...Array.from({ length: lead }, () => null),
    ...Array.from({ length: total }, (_, index) => `${month}-${pad(index + 1, 2)}`),
  ];
  while (cells.length % 7 !== 0) {
    cells.push(null);
  }
  return Array.from({ length: cells.length / 7 }, (_, week) => cells.slice(week * 7, week * 7 + 7));
}

/** `day` held inside `min` and `max`, either of which may be missing. */
function clampDay(day: IsoDate, min?: IsoDate, max?: IsoDate): IsoDate {
  if (min && day < min) {
    return min;
  }
  if (max && day > max) {
    return max;
  }
  return day;
}

/** Today, as the reader's calendar sees it: the local date, not the UTC one. */
function todayIso(now: Date = new Date()): IsoDate {
  return `${pad(now.getFullYear(), 4)}-${pad(now.getMonth() + 1, 2)}-${pad(now.getDate(), 2)}`;
}

/**
 * The first day of the week for `locale` (Monday in most of Europe, Sunday in the United States),
 * from the engine's own locale data. A runtime without it, or a locale it cannot read, gets
 * Sunday, which is what a calendar with no locale shows.
 */
function localeWeekStart(locale?: string): Weekday {
  try {
    const intl = new Intl.Locale(locale ?? new Intl.DateTimeFormat().resolvedOptions().locale) as
      | (Intl.Locale & {
          getWeekInfo?: () => { firstDay: number };
          weekInfo?: { firstDay: number };
        })
      | undefined;
    const firstDay = (intl?.getWeekInfo?.() ?? intl?.weekInfo)?.firstDay;
    // The engine counts Monday as 1 and Sunday as 7.
    return firstDay ? ((firstDay % 7) as Weekday) : 0;
  } catch {
    return 0;
  }
}

export {
  addDays,
  addMonths,
  clampDay,
  daysInMonth,
  endOfWeek,
  formatDay,
  isIsoDate,
  localeWeekStart,
  monthOf,
  monthWeeks,
  parseDay,
  parseMonth,
  shiftMonths,
  startOfWeek,
  todayIso,
  weekdayOf,
};
export type { IsoDate, IsoMonth, Weekday };
