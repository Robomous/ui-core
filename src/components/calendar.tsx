"use client";

import * as React from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import {
  addDays,
  addMonths,
  clampDay,
  endOfWeek,
  isIsoDate,
  localeWeekStart,
  monthOf,
  monthWeeks,
  parseDay,
  parseMonth,
  shiftMonths,
  startOfWeek,
  todayIso,
  type IsoDate,
  type IsoMonth,
  type Weekday,
} from "../lib/calendar-dates.js";
import { Button, buttonVariants } from "./button.js";

/**
 * A range of days, both ends inclusive and written as `yyyy-mm-dd`. While a reader has chosen
 * only the first end, `to` is missing. It is the shape `FilterBar` keeps for a custom date range.
 */
interface CalendarRange {
  /** The first day of the range. */
  from?: string;
  /** The last day of the range. */
  to?: string;
}

/** A day that carries something, for `markers`. */
interface CalendarMarker {
  /** The day, as `yyyy-mm-dd`. */
  date: string;
  /** What it carries, added to the day's name: "Black Friday", "Invoice due". */
  label: string;
}

type CalendarBaseProps = Omit<React.ComponentProps<"div">, "defaultValue" | "onChange"> & {
  /**
   * The month on show, as `yyyy-mm`. Controlled: pair it with `onMonthChange`. Without it the
   * calendar opens on `defaultMonth`, else on the month of the chosen day, else on today's.
   */
  month?: string;
  /** The month an uncontrolled calendar opens on, as `yyyy-mm`. */
  defaultMonth?: string;
  /** Called with the new month, as `yyyy-mm`, when the reader moves to another one. */
  onMonthChange?: (month: string) => void;
  /** The first day that can be chosen, as `yyyy-mm-dd`. Earlier days are shown but disabled. */
  min?: string;
  /** The last day that can be chosen, as `yyyy-mm-dd`. Later days are shown but disabled. */
  max?: string;
  /** Called with each day, as `yyyy-mm-dd`; return `true` for one that cannot be chosen. */
  isDateDisabled?: (date: string) => boolean;
  /**
   * The locale the month, the weekdays and the day names are written in (a BCP 47 tag such as
   * `"es-MX"`). The runtime's by default. A page rendered on a server and hydrated in a browser
   * with another locale should pass it, so both write the same words.
   */
  locale?: string;
  /**
   * The weekday a week starts on, `0` for Sunday to `6` for Saturday. The locale's own by default:
   * Monday in most of Europe, Sunday in the United States.
   */
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  /**
   * How the weekdays over the grid are written: `narrow`, one letter ("M"), or `short`, an
   * abbreviation ("Mon"). A screen reader hears the full name either way.
   */
  weekdayFormat?: "narrow" | "short";
  /**
   * Days that carry something, an event or a deadline, drawn as a dot under the number. Each
   * `label` is added to its day's name, which a screen reader hears; a legend saying what the dots
   * are is the page's to write.
   */
  markers?: CalendarMarker[];
  /**
   * The day taken as today, as `yyyy-mm-dd`. The reader's own date by default; set it for a
   * demo, a test or a screenshot that must not change from one day to the next.
   */
  today?: string;
  /** The name of the button that shows the month before. */
  previousMonthLabel?: string;
  /** The name of the button that shows the month after. */
  nextMonthLabel?: string;
  /** Added to the name of the first day of a range, which a screen reader hears. */
  rangeStartLabel?: string;
  /** Added to the name of the last day of a range, which a screen reader hears. */
  rangeEndLabel?: string;
};

/** What a single-day calendar takes and reports. */
type CalendarSingleSelection = {
  /** `single` chooses one day; `range` chooses a first and a last. */
  mode?: "single";
  /** The chosen day, as `yyyy-mm-dd`. Controlled: pair it with `onValueChange`. */
  value?: string;
  /** The day an uncontrolled calendar starts with chosen. */
  defaultValue?: string;
  /** Called with the day the reader chose, as `yyyy-mm-dd`. */
  onValueChange?: (value: string) => void;
};

/** What a range calendar takes and reports. */
type CalendarRangeSelection = {
  /** `single` chooses one day; `range` chooses a first and a last. */
  mode: "range";
  /** The chosen range. Controlled: pair it with `onValueChange`. */
  value?: CalendarRange;
  /** The range an uncontrolled calendar starts with chosen. */
  defaultValue?: CalendarRange;
  /**
   * Called as the reader chooses. The first click gives `{ from }`; the second completes it as
   * `{ from, to }`, swapped when it came before the first; a third starts again.
   */
  onValueChange?: (value: CalendarRange) => void;
};

type CalendarSingleProps = CalendarBaseProps & CalendarSingleSelection;
type CalendarRangeProps = CalendarBaseProps & CalendarRangeSelection;

type CalendarProps = CalendarBaseProps & (CalendarSingleSelection | CalendarRangeSelection);

/** What is chosen, in one shape for both modes: a single day is a range with only a `from`. */
interface Selection {
  from?: IsoDate;
  to?: IsoDate;
}

const validDay = (value: string | undefined) => (isIsoDate(value) ? value : undefined);

function toSelection(
  mode: "single" | "range",
  value: string | CalendarRange | undefined,
): Selection {
  if (mode === "single") {
    return { from: typeof value === "string" ? validDay(value) : undefined };
  }
  const range = typeof value === "object" ? value : undefined;
  return { from: validDay(range?.from), to: validDay(range?.to) };
}

/** The range the reader has chosen or is choosing: its ends, in order, when it has any. */
function orderedRange(from: IsoDate | undefined, to: IsoDate | undefined) {
  if (from && to) {
    return from <= to ? { start: from, end: to } : { start: to, end: from };
  }
  return from || to ? { start: (from ?? to)!, end: (from ?? to)! } : undefined;
}

const WEEKDAY_ANCHOR = "2023-01-01"; // a Sunday

/**
 * A month of days to read and to choose from: a header with the month and the two buttons that move
 * it, then a grid of its days. It chooses one day (`mode="single"`) or a first and a last
 * (`mode="range"`), as ISO dates (`yyyy-mm-dd`), the shape `<input type="date">` and `FilterBar`
 * keep, so a value moves between them untouched.
 *
 * It follows the WAI-ARIA date picker pattern. The days are a grid with one tab stop. The arrows
 * move a day or a week, Home and End go to the start and the end of the week, and Page Up and Page
 * Down move a month (a year with Shift); Enter and Space choose. The month is announced when it
 * changes. A day outside `min`/`max`, or that `isDateDisabled` rules out, stays in the grid, named
 * and focusable, and cannot be chosen.
 *
 * Months, weekdays and day names come from `Intl` for the `locale`, so the component has no date
 * library. The words of its two buttons and of a range's ends are props.
 *
 * The month sits at the start of the header with both buttons at the end. Days are circles, today
 * wears a ring, a range is a band rounded into its two ends, and a day in `markers` carries a dot.
 */
function Calendar({
  mode = "single",
  value: valueProp,
  defaultValue,
  onValueChange,
  month: monthProp,
  defaultMonth,
  onMonthChange,
  min: minProp,
  max: maxProp,
  isDateDisabled,
  locale,
  weekStartsOn: weekStartsOnProp,
  weekdayFormat = "narrow",
  markers,
  today: todayProp,
  previousMonthLabel = "Previous month",
  nextMonthLabel = "Next month",
  rangeStartLabel = "Start of range",
  rangeEndLabel = "End of range",
  className,
  ...rest
}: CalendarProps) {
  const captionId = React.useId();
  const gridRef = React.useRef<HTMLTableElement>(null);

  const min = validDay(minProp);
  const max = validDay(maxProp);
  const [renderedToday] = React.useState(() => todayIso());
  const today = validDay(todayProp) ?? renderedToday;
  const localeStart = React.useMemo(() => localeWeekStart(locale), [locale]);
  const weekStartsOn: Weekday = weekStartsOnProp ?? localeStart;

  // The chosen days, controlled or not.
  const [ownSelection, setOwnSelection] = React.useState(() =>
    toSelection(mode, defaultValue as string | CalendarRange | undefined),
  );
  const selection =
    valueProp === undefined
      ? ownSelection
      : toSelection(mode, valueProp as string | CalendarRange | undefined);

  // The month on show, controlled or not.
  const [ownMonth, setOwnMonth] = React.useState<IsoMonth>(() => {
    const opening = parseMonth(defaultMonth) ? defaultMonth : undefined;
    return opening ?? monthOf(selection.from ?? selection.to ?? today);
  });
  const month = parseMonth(monthProp) ? monthProp! : ownMonth;

  const showMonth = (next: IsoMonth) => {
    if (next === month) {
      return;
    }
    if (monthProp === undefined) {
      setOwnMonth(next);
    }
    onMonthChange?.(next);
  };

  // The one day the Tab key reaches: the one last focused, else the chosen day, else today.
  const [focused, setFocused] = React.useState<IsoDate>();
  const tabStop = (() => {
    if (focused && monthOf(focused) === month) {
      return focused;
    }
    const candidates = [selection.from, selection.to, today].filter(
      (day): day is IsoDate => !!day && monthOf(day) === month,
    );
    const first = candidates[0] ?? `${month}-01`;
    const held = clampDay(first, min, max);
    return monthOf(held) === month ? held : first;
  })();

  // A key that moves focus to a day the render has yet to draw (another month) is carried here.
  const pendingFocus = React.useRef<IsoDate>(undefined);
  React.useEffect(() => {
    const target = pendingFocus.current;
    if (!target) {
      return;
    }
    pendingFocus.current = undefined;
    gridRef.current?.querySelector<HTMLElement>(`[data-day="${target}"]`)?.focus();
  });

  // The end a reader would complete a half-chosen range with, shown as they point at or reach it.
  const [preview, setPreview] = React.useState<IsoDate>();

  const disabled = (day: IsoDate) =>
    Boolean((min && day < min) || (max && day > max) || isDateDisabled?.(day));

  const choose = (day: IsoDate) => {
    if (disabled(day)) {
      return;
    }
    setFocused(day);
    if (mode === "range") {
      const { from, to } = selection;
      const open = from && !to ? from : !from && to ? to : undefined;
      const next: CalendarRange = open
        ? day < open
          ? { from: day, to: open }
          : { from: open, to: day }
        : { from: day };
      if (valueProp === undefined) {
        setOwnSelection(next);
      }
      (onValueChange as CalendarRangeSelection["onValueChange"])?.(next);
      return;
    }
    if (valueProp === undefined) {
      setOwnSelection({ from: day });
    }
    (onValueChange as CalendarSingleSelection["onValueChange"])?.(day);
  };

  const step = (months: number) => {
    const next = addMonths(month, months);
    if ((months < 0 && min && next < monthOf(min)) || (months > 0 && max && next > monthOf(max))) {
      return;
    }
    setFocused(clampDay(shiftMonths(tabStop, months), min, max));
    showMonth(next);
  };

  const onGridKeyDown = (event: React.KeyboardEvent<HTMLTableElement>) => {
    const day = (event.target as HTMLElement).closest<HTMLElement>("[data-day]")?.dataset.day;
    if (!day || event.ctrlKey || event.metaKey || event.altKey) {
      return;
    }
    // The page's direction is read only for a horizontal arrow, the one key it changes.
    const horizontal = (sign: 1 | -1) =>
      addDays(day, getComputedStyle(event.currentTarget).direction === "rtl" ? -sign : sign);
    let next: IsoDate | undefined;
    switch (event.key) {
      case "ArrowLeft":
        next = horizontal(-1);
        break;
      case "ArrowRight":
        next = horizontal(1);
        break;
      case "ArrowUp":
        next = addDays(day, -7);
        break;
      case "ArrowDown":
        next = addDays(day, 7);
        break;
      case "Home":
        next = startOfWeek(day, weekStartsOn);
        break;
      case "End":
        next = endOfWeek(day, weekStartsOn);
        break;
      case "PageUp":
        next = shiftMonths(day, event.shiftKey ? -12 : -1);
        break;
      case "PageDown":
        next = shiftMonths(day, event.shiftKey ? 12 : 1);
        break;
    }
    if (!next) {
      return;
    }
    event.preventDefault();
    const target = clampDay(next, min, max);
    pendingFocus.current = target;
    setFocused(target);
    showMonth(monthOf(target));
  };

  const formats = React.useMemo(
    () => ({
      dayName: new Intl.DateTimeFormat(locale, { dateStyle: "full", timeZone: "UTC" }),
      number: new Intl.NumberFormat(locale),
      caption: new Intl.DateTimeFormat(locale, { month: "long", year: "numeric", timeZone: "UTC" }),
      weekdayShort: new Intl.DateTimeFormat(locale, { weekday: weekdayFormat, timeZone: "UTC" }),
      weekdayLong: new Intl.DateTimeFormat(locale, { weekday: "long", timeZone: "UTC" }),
    }),
    [locale, weekdayFormat],
  );
  // What each marked day carries, read with its name.
  const marked = React.useMemo(() => {
    const labels = new Map<string, string[]>();
    for (const marker of markers ?? []) {
      if (isIsoDate(marker.date)) {
        labels.set(marker.date, [...(labels.get(marker.date) ?? []), marker.label]);
      }
    }
    return labels;
  }, [markers]);
  const captionText = formats.caption.format(parseMonth(month));
  const weekdays = Array.from({ length: 7 }, (_, index) => {
    const date = parseDay(addDays(WEEKDAY_ANCHOR, (weekStartsOn + index) % 7))!;
    return { short: formats.weekdayShort.format(date), long: formats.weekdayLong.format(date) };
  });

  const weeks = monthWeeks(month, weekStartsOn);
  const range = orderedRange(selection.from, selection.to);
  const spans = Boolean(range && range.start !== range.end);
  // While one end is chosen, the days up to the one pointed at are the range the next click makes.
  const halfChosen =
    mode === "range" && selection.from && !selection.to ? selection.from : undefined;
  const previewRange = halfChosen && preview ? orderedRange(halfChosen, preview) : undefined;

  const canGoBack = !(min && month <= monthOf(min));
  const canGoForward = !(max && month >= monthOf(max));

  return (
    <div data-slot="calendar" data-mode={mode} className={cn("w-fit", className)} {...rest}>
      <div data-slot="calendar-header" className="flex h-8 items-center gap-0.5 ps-2">
        <div
          id={captionId}
          data-slot="calendar-caption"
          aria-live="polite"
          className="me-auto text-[0.8125rem] font-semibold"
        >
          {captionText}
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon-lg"
          data-slot="calendar-previous"
          aria-label={previousMonthLabel}
          aria-disabled={!canGoBack || undefined}
          onClick={() => canGoBack && step(-1)}
        >
          <ChevronLeftIcon className="cn-rtl-flip" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon-lg"
          data-slot="calendar-next"
          aria-label={nextMonthLabel}
          aria-disabled={!canGoForward || undefined}
          onClick={() => canGoForward && step(1)}
        >
          <ChevronRightIcon className="cn-rtl-flip" />
        </Button>
      </div>
      <table
        ref={gridRef}
        role="grid"
        data-slot="calendar-grid"
        aria-labelledby={captionId}
        // A 4px gap between weeks, so a band reads as a pill rather than a stripe.
        className="w-66.5 table-fixed border-separate border-spacing-x-0 border-spacing-y-1"
        onKeyDown={onGridKeyDown}
        onPointerLeave={() => setPreview(undefined)}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) {
            setPreview(undefined);
          }
        }}
      >
        <thead>
          <tr>
            {weekdays.map((weekday) => (
              <th
                key={weekday.long}
                scope="col"
                abbr={weekday.long}
                data-slot="calendar-weekday"
                className="h-7 text-[0.6875rem] font-medium text-muted-foreground"
              >
                {weekday.short}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week, weekIndex) => (
            <tr key={weekIndex} data-slot="calendar-week">
              {week.map((day, index) => {
                if (!day) {
                  return <td key={index} aria-hidden="true" className="h-8 w-9.5 p-0" />;
                }
                const isStart = range?.start === day;
                const isEnd = range?.end === day;
                const inRange = Boolean(range && day > range.start && day < range.end);
                const isSelected = isStart || isEnd || inRange;
                // The preview takes in the chosen end it grows from, so its band reaches under it.
                const inPreview = Boolean(
                  previewRange && day >= previewRange.start && day <= previewRange.end,
                );
                const edge = week[index - 1] ? undefined : true;
                const edgeEnd = week[index + 1] ? undefined : true;
                // The band, a chosen range's or a preview's, rounds into its ends and at each row's.
                const band = spans ? range : previewRange;
                const banded = (spans && isSelected) || inPreview;
                const bandStart = banded && (day === band?.start || edge) ? true : undefined;
                const bandEnd = banded && (day === band?.end || edgeEnd) ? true : undefined;
                const isToday = day === today;
                const markerLabels = marked.get(day);
                const label = [
                  formats.dayName.format(parseDay(day)),
                  spans && isStart ? rangeStartLabel : undefined,
                  spans && isEnd ? rangeEndLabel : undefined,
                  ...(markerLabels ?? []),
                ]
                  .filter(Boolean)
                  .join(", ");
                return (
                  <td
                    key={day}
                    role="gridcell"
                    data-slot="calendar-cell"
                    aria-selected={isSelected || undefined}
                    data-range-start={(spans && isStart) || undefined}
                    data-range-end={(spans && isEnd) || undefined}
                    data-range-middle={inRange || undefined}
                    data-range-preview={inPreview || undefined}
                    data-row-start={edge}
                    data-row-end={edgeEnd}
                    data-band-start={bandStart}
                    data-band-end={bandEnd}
                    className={cn(
                      "relative h-8 w-9.5 p-0",
                      "before:pointer-events-none before:absolute before:inset-0",
                      "data-range-start:before:bg-selection/10 data-range-middle:before:bg-selection/10 data-range-end:before:bg-selection/10 data-range-preview:before:bg-muted/60",
                      // Inset by the gap beside the circle, so the band's round end is the day's.
                      "data-band-start:before:start-0.75 data-band-start:before:rounded-s-full data-band-end:before:end-0.75 data-band-end:before:rounded-e-full",
                    )}
                  >
                    <button
                      type="button"
                      data-slot="calendar-day"
                      data-day={day}
                      data-selected={isStart || isEnd ? true : undefined}
                      data-today={isToday || undefined}
                      data-marked={markerLabels ? true : undefined}
                      tabIndex={day === tabStop ? 0 : -1}
                      aria-label={label}
                      aria-current={isToday ? "date" : undefined}
                      aria-disabled={disabled(day) || undefined}
                      onClick={() => choose(day)}
                      onPointerEnter={() => setPreview(day)}
                      onFocus={() => {
                        setFocused(day);
                        setPreview(day);
                      }}
                      className={cn(
                        buttonVariants({ variant: "ghost", size: "icon-lg" }),
                        "relative mx-auto flex size-8 rounded-full text-[0.8125rem] font-normal tabular-nums",
                        // Today is a ring; a dot is a marker's.
                        "data-today:not-data-selected:inset-ring-1 data-today:not-data-selected:inset-ring-border",
                        "data-marked:after:absolute data-marked:after:bottom-1 data-marked:after:size-[3px] data-marked:after:rounded-full data-marked:after:bg-current",
                        "data-selected:bg-selection data-selected:text-selection-foreground hover:data-selected:bg-[color-mix(in_oklab,var(--selection),var(--foreground)_10%)] hover:data-selected:text-selection-foreground data-selected:focus-visible:border-selection data-selected:focus-visible:focus-ring-selection",
                        inRange &&
                          "bg-transparent text-selection-ink hover:bg-selection/15 hover:text-selection-ink dark:hover:bg-selection/15",
                        inPreview && !isStart && !isEnd && "bg-transparent hover:bg-muted",
                      )}
                    >
                      {formats.number.format(Number(day.slice(8)))}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
          {/* Every month is six weeks tall, so the popover that holds it does not jump. */}
          {Array.from({ length: Math.max(0, 6 - weeks.length) }, (_, index) => (
            <tr key={`spare-${index}`} aria-hidden="true" data-slot="calendar-spare">
              <td colSpan={7} className="h-8 p-0" />
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export { Calendar };
export type {
  CalendarMarker,
  CalendarProps,
  CalendarRange,
  CalendarRangeProps,
  CalendarSingleProps,
};
