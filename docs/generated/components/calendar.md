# Calendar

> A month of days to read and to choose from, one day or a range, as ISO dates. A grid with the WAI-ARIA date picker keys, words from Intl and no date library.

```tsx
import { Calendar } from "@robomous/ui-core";
import type {
  CalendarMarker,
  CalendarProps,
  CalendarRange,
  CalendarRangeProps,
  CalendarSingleProps,
} from "@robomous/ui-core";
```

- **Category:** Forms
- **Built on:** Native HTML and Intl, WAI-ARIA date picker dialog pattern
- **Source:** `src/components/calendar.tsx`
- **Package:** `@robomous/ui-core@0.7.0`

## When to use

The reader chooses a day or a span of days and benefits from seeing the month around it, such as a due date, a booking or a custom date range.

## When not to use

For a date the reader already knows and types, such as a birth date, use an Input with `type="date"`. For a few named spans like "Last 7 days", use RadioGroup or ToggleGroup. To choose a time of day, use Select or Input.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `Calendar` | `calendar`, `calendar-header`, `calendar-caption`, `calendar-previous`, `calendar-next`, `calendar-grid`, `calendar-weekday`, `calendar-week`, `calendar-cell`, `calendar-day`, `calendar-spare` | A month of days to read and to choose from: a header with the month and the two buttons that move it, then a grid of its days. It chooses one day (`mode="single"`) or a first and a last (`mode="range"`), as ISO dates (`yyyy-mm-dd`), the shape `<input type="date">` and `FilterBar` keep, so a value moves between them untouched. It follows the WAI-ARIA date picker pattern. The days are a grid with one tab stop. The arrows move a day or a week, Home and End go to the start and the end of the week, and Page Up and Page Down move a month (a year with Shift); Enter and Space choose. The month is announced when it changes. A day outside `min`/`max`, or that `isDateDisabled` rules out, stays in the grid, named and focusable, and cannot be chosen. Months, weekdays and day names come from `Intl` for the `locale`, so the component has no date library. The words of its two buttons and of a range's ends are props. The month sits at the start of the header with both buttons at the end. Days are circles, today wears a ring, a range is a band rounded into its two ends, and a day in `markers` carries a dot. |

Also exported: `CalendarMarker`, `CalendarProps`, `CalendarRange`, `CalendarRangeProps`, `CalendarSingleProps`.

## API

### Calendar

Accepts everything `CalendarProps` & `CalendarBaseProps` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `month` | `string` | — | The month on show, as `yyyy-mm`. Controlled: pair it with `onMonthChange`. Without it the calendar opens on `defaultMonth`, else on the month of the chosen day, else on today's. |
| `defaultMonth` | `string` | — | The month an uncontrolled calendar opens on, as `yyyy-mm`. |
| `onMonthChange` | `(month: string) => void` | — | Called with the new month, as `yyyy-mm`, when the reader moves to another one. |
| `min` | `string` | — | The first day that can be chosen, as `yyyy-mm-dd`. Earlier days are shown but disabled. |
| `max` | `string` | — | The last day that can be chosen, as `yyyy-mm-dd`. Later days are shown but disabled. |
| `isDateDisabled` | `(date: string) => boolean` | — | Called with each day, as `yyyy-mm-dd`; return `true` for one that cannot be chosen. |
| `locale` | `string` | — | The locale the month, the weekdays and the day names are written in (a BCP 47 tag such as `"es-MX"`). The runtime's by default. A page rendered on a server and hydrated in a browser with another locale should pass it, so both write the same words. |
| `weekStartsOn` | `0 \| 1 \| 2 \| 3 \| 4 \| 5 \| 6` | — | The weekday a week starts on, `0` for Sunday to `6` for Saturday. The locale's own by default: Monday in most of Europe, Sunday in the United States. |
| `weekdayFormat` | `"narrow" \| "short"` | `"narrow"` | How the weekdays over the grid are written: `narrow`, one letter ("M"), or `short`, an abbreviation ("Mon"). A screen reader hears the full name either way. |
| `markers` | `CalendarMarker[]` | — | Days that carry something, an event or a deadline, drawn as a dot under the number. Each `label` is added to its day's name, which a screen reader hears; a legend saying what the dots are is the page's to write. |
| `today` | `string` | — | The day taken as today, as `yyyy-mm-dd`. The reader's own date by default; set it for a demo, a test or a screenshot that must not change from one day to the next. |
| `previousMonthLabel` | `string` | `"Previous month"` | The name of the button that shows the month before. |
| `nextMonthLabel` | `string` | `"Next month"` | The name of the button that shows the month after. |
| `rangeStartLabel` | `string` | `"Start of range"` | Added to the name of the first day of a range, which a screen reader hears. |
| `rangeEndLabel` | `string` | `"End of range"` | Added to the name of the last day of a range, which a screen reader hears. |
| `mode` | `"single" \| "range"` | `"single"` | `single` chooses one day; `range` chooses a first and a last. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

## Variants

None.

## State

- `Calendar`: controlled with `month`, uncontrolled with `defaultMonth`; `onMonthChange` reports changes.
- `Calendar`: controlled with `value`, uncontrolled with `defaultValue`; `onValueChange` reports changes.

## Composition

- **Behaviour from:** native HTML, no behaviour library
- **Composes:** `Button`

## Guide

Demo `examples/catalog/src/demos/calendar/overview.tsx`:

```tsx
import { Calendar } from "@robomous/ui-core";

/** One day out of a month. Click it, or move with the arrow keys and press Enter; Page Up and Page Down change the month. */
export default function Overview() {
  return (
    <div className="rounded-lg border p-3">
      <Calendar today="2026-12-16" defaultValue="2026-12-18" weekStartsOn={0} />
    </div>
  );
}
```

### Usage

```tsx
import { Calendar } from "@robomous/ui-core";

export function DueDate() {
  const [due, setDue] = useState<string>();
  return <Calendar value={due} onValueChange={setDue} />;
}
```

A day is an ISO date, `yyyy-mm-dd`, and a month is `yyyy-mm`. They are the shape
`<input type="date">` and `FilterBar` already keep, so a value moves between them untouched, and a
router or a loader can read it from a URL.

> **Note: The calendar fills no box and draws no border**
>
> It is `w-fit`, seven columns of 2.375rem. Put it in a Popover, a Card or a `border p-3` of your
> own; `FilterBar` does the first. In a page that is rendered on a server and hydrated in a browser,
> give it a `locale` and either a `defaultMonth` or a `value`: with neither, the month and the words
> come from the runtime, which may not be the same on both sides.

### Composition

`Calendar` is one part. It renders a header (the month, which is a polite live region, at its start
and the two month buttons together at its end), then a `table` with `role="grid"`: weekday column
headers and a `gridcell` for every day, each holding a button named by its full date. Its slots are
`calendar`, `calendar-header`, `calendar-previous`, `calendar-next`, `calendar-caption`,
`calendar-grid`, `calendar-weekday`, `calendar-week`, `calendar-cell` and `calendar-day`.

- **Value:** `mode="single"` (the default) takes `value`, `defaultValue` and `onValueChange` of one
  ISO date. `mode="range"` takes a `{ from, to }` of them; `to` is missing until the second click.
- **Month:** `month`, `defaultMonth` and `onMonthChange`, as `yyyy-mm`. Without them it opens on the
  chosen day's month, else on today's.
- **Limits:** `min`, `max` and `isDateDisabled`.
- **Words:** `locale`, `weekStartsOn`, `weekdayFormat` (`narrow`, one letter, by default, or
  `short`), `previousMonthLabel`, `nextMonthLabel`, `rangeStartLabel` and `rangeEndLabel`.
- **Markers:** `markers`, a list of `{ date, label }`, puts a dot under each day and adds its label
  to the day's name.
- **`today`** fixes the day taken as today, for a demo, a test or a screenshot.

Days are circles and today wears a ring. A range is a band rounded into its two ends and at the
edge of each week, in the `selection` tint; its ends are filled with `selection`.

Days outside the month are left empty rather than shown from the next one, so a day belongs to one
month and one click means one thing. Every month is six rows tall, so a Popover around it does not
jump when the reader moves.

### Examples

#### Range

The first click starts the range and the second ends it; a second day before the first swaps the
two, and a third click starts again. While one end is chosen, the days up to the one under the
pointer or the focus are drawn as a quiet preview, which reaches under the end it grows from. A
screen reader hears "Start of range" and "End of range" on the two ends, and every day in between is
`aria-selected`.

Demo `examples/catalog/src/demos/calendar/range.tsx`:

```tsx
import { Calendar } from "@robomous/ui-core";

/** A first and a last day. The first click starts the range, the second ends it, and the days between are drawn as a band; a second day before the first swaps the two. */
export default function Range() {
  return (
    <div className="rounded-lg border p-3">
      <Calendar
        mode="range"
        today="2026-12-16"
        defaultValue={{ from: "2026-12-09", to: "2026-12-16" }}
        weekStartsOn={0}
      />
    </div>
  );
}
```

#### Controlled

`value` and `month` are yours when you pass them, and the calendar moves only when you do. A range
the page owns is a `{ from, to }` object, which is also what `FilterBar` keeps for a custom range.

Demo `examples/catalog/src/demos/calendar/controlled.tsx`:

```tsx
import { useState } from "react";
import { Calendar, type CalendarRange } from "@robomous/ui-core";

/** `value` and `month` are the page's own. A range is `{ from, to }` of ISO dates, the shape `FilterBar` keeps; `to` is missing until the second click. */
export default function Controlled() {
  const [range, setRange] = useState<CalendarRange>({ from: "2026-12-09" });
  const [month, setMonth] = useState("2026-12");

  return (
    <div className="flex flex-col items-start gap-3">
      <div className="rounded-lg border p-3">
        <Calendar
          mode="range"
          today="2026-12-16"
          weekStartsOn={0}
          value={range}
          onValueChange={setRange}
          month={month}
          onMonthChange={setMonth}
        />
      </div>
      <p className="text-xs text-muted-foreground tabular-nums">
        {range.from ?? "…"} to {range.to ?? "…"} · showing {month}
      </p>
    </div>
  );
}
```

#### Limits

`min` and `max` take ISO dates and `isDateDisabled` takes a function of one. A day that cannot be
chosen stays in the grid, dimmed, named and reachable by arrow, with `aria-disabled`, so the
keyboard does not jump over it and a screen reader says why nothing happens. The arrows stop at the
months the limits allow.

Demo `examples/catalog/src/demos/calendar/limits.tsx`:

```tsx
import { Calendar } from "@robomous/ui-core";

/** `min` and `max` bound what can be chosen, and `isDateDisabled` rules out single days, here the weekends. The days stay in the grid, named and reachable by arrow, and cannot be chosen. At the first and last month the arrow button disables itself. */
export default function Limits() {
  return (
    <div className="rounded-lg border p-3">
      <Calendar
        today="2026-12-16"
        weekStartsOn={0}
        defaultMonth="2026-12"
        min="2026-12-07"
        max="2027-01-22"
        isDateDisabled={(day) => {
          const weekday = new Date(`${day}T00:00:00Z`).getUTCDay();
          return weekday === 0 || weekday === 6;
        }}
      />
    </div>
  );
}
```

#### Locale

The month, the weekday names and the full dates a screen reader hears are written by `Intl` for the
`locale`. The first day of the week follows the locale too, from the engine's own data, unless
`weekStartsOn` says otherwise (`0` is Sunday).

Demo `examples/catalog/src/demos/calendar/locale.tsx`:

```tsx
import { Calendar } from "@robomous/ui-core";

/** The month, the weekdays and the names a screen reader hears come from `Intl` for the `locale`, and the week starts on `weekStartsOn`. The words of the two buttons are props. */
export default function Locale() {
  return (
    <div className="rounded-lg border p-3">
      <Calendar
        today="2026-12-16"
        defaultValue="2026-12-18"
        locale="es-MX"
        weekStartsOn={1}
        previousMonthLabel="Mes anterior"
        nextMonthLabel="Mes siguiente"
      />
    </div>
  );
}
```

#### Markers

A day that carries something, an event or a deadline, wears a dot under its number, in the day's
own ink, so it turns white on a chosen end. The dot is never alone: the marker's `label` is added to
the day's name ("Friday, November 27, 2026, Black Friday"), and the page writes a legend for the
eye. Here the calendar sits under a range field, with the legend and how long the range runs.

Demo `examples/catalog/src/demos/calendar/markers.tsx`:

```tsx
import { useState } from "react";
import { CalendarIcon, ChevronDownIcon } from "lucide-react";
import {
  Button,
  Calendar,
  Popover,
  PopoverContent,
  PopoverTrigger,
  type CalendarRange,
} from "@robomous/ui-core";

const EVENTS = [
  { date: "2026-11-27", label: "Black Friday" },
  { date: "2026-11-30", label: "Cyber Monday" },
];

const format = (options: Intl.DateTimeFormatOptions) => {
  const formatter = new Intl.DateTimeFormat("en-US", { ...options, timeZone: "UTC" });
  return (day: string) => formatter.format(new Date(`${day}T00:00:00Z`));
};
const short = format({ month: "short", day: "numeric" });
const dated = format({ weekday: "short", month: "short", day: "numeric" });
const days = (from: string, to: string) =>
  Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000) + 1;

/** A range field: the days that carry an event wear a dot and say so to a screen reader, a legend says what the dots are, and a line under it says how long the range runs. */
export default function Markers() {
  const [range, setRange] = useState<CalendarRange>({ from: "2026-11-23", to: "2026-11-30" });
  const { from, to } = range;
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="secondary" size="lg" className="w-72 justify-start text-sm font-normal">
          <CalendarIcon data-icon="inline-start" className="text-muted-foreground" />
          <span className="text-muted-foreground">Runs</span>
          <span className="ms-auto font-medium tabular-nums">
            {from ? `${short(from)} – ${to ? short(to) : "…"}` : "Pick dates"}
          </span>
          <ChevronDownIcon data-icon="inline-end" className="text-muted-foreground" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" aria-label="Runs" className="w-auto gap-3 p-3">
        <Calendar
          mode="range"
          today="2026-11-08"
          min="2026-11-08"
          weekStartsOn={0}
          locale="en-US"
          markers={EVENTS}
          value={range}
          onValueChange={setRange}
        />
        <ul aria-label="Events" className="flex flex-col gap-1.5 px-2 text-muted-foreground">
          {EVENTS.map((event) => (
            <li key={event.date} className="flex items-center gap-2">
              <span aria-hidden className="size-1 rounded-full bg-current" />
              {event.label} · {short(event.date)}
            </li>
          ))}
        </ul>
        <p className="px-2 pb-1 text-muted-foreground tabular-nums">
          {from && to ? (
            <>
              {days(from, to)} days · ends{" "}
              <strong className="font-semibold text-foreground">{dated(to)}</strong>
            </>
          ) : (
            "Pick the last day"
          )}
        </p>
      </PopoverContent>
    </Popover>
  );
}
```

#### In a Popover

A date field is a button and a Popover around a Calendar. Close it from `onValueChange`; Radix
returns focus to the button.

Demo `examples/catalog/src/demos/calendar/date-picker.tsx`:

```tsx
import { useState } from "react";
import { CalendarIcon } from "lucide-react";
import { Button, Calendar, Popover, PopoverContent, PopoverTrigger } from "@robomous/ui-core";

const format = new Intl.DateTimeFormat("en-US", {
  dateStyle: "long",
  timeZone: "UTC",
});

/** A date field built from parts: a button that opens a Popover around a Calendar, closing on a choice. Escape returns focus to the button. */
export default function DatePicker() {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState<string>();

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" className="w-48 justify-start font-normal">
          <CalendarIcon data-icon="inline-start" />
          {value ? format.format(new Date(`${value}T00:00:00Z`)) : "Pick a date"}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-auto p-3">
        <Calendar
          today="2026-12-16"
          weekStartsOn={0}
          value={value}
          onValueChange={(next) => {
            setValue(next);
            setOpen(false);
          }}
        />
      </PopoverContent>
    </Popover>
  );
}
```

### Guidelines

**Do**

- Keep the value as an ISO date and format it for the reader only where it is shown.
- Pass `locale` and `weekStartsOn` when the page is not in English, and translate the two buttons.
- Use `min`, `max` and `isDateDisabled` for days that cannot be chosen, instead of hiding the choice afterwards.
- Say what the reader is choosing in the label of whatever holds the calendar: a Popover trigger, a heading.

**Don't**

- Don't use it to type a date the reader knows by heart; an `Input` with `type="date"` is faster.
- Don't put a time in the value; it is a calendar day, with no time zone.
- Don't pass a `Date` object, or a date-fns locale: the value is a string and the locale a BCP 47 tag.
- Don't rely on the month the server rendered when the page may hydrate in another locale or on another day.

### Accessibility

It follows the WAI-ARIA date picker pattern's grid. The days are a `grid` named by the month shown
above it, with column headers that show one letter and carry the full weekday name as `abbr`, and
each day is a button named by its full date ("Wednesday, December 16, 2026"). The month is announced
when it changes. Today is `aria-current="date"`, and a chosen day, or every day of a range, is
`aria-selected`.

Only one day is a tab stop, the chosen one, else today, else the first, and the arrow keys move
focus between days, so the grid costs one Tab. Moving past the end of a month shows the next one
and keeps focus on its day. A day that cannot be chosen is `aria-disabled`, not `disabled`, so it
stays focusable. The two month buttons are named and, at a limit, `aria-disabled` while keeping
focus. In a right-to-left page the arrows mirror: the left arrow goes to the next day.

Selection is never colour alone: the chosen days are filled, today has a ring and
`aria-current="date"`, a range's ends are named, and a marked day's label is in its name. There is
no month or year dropdown; Page Up and Page Down move a month and Shift with them a year.

| Key | Action |
| --- | --- |
| Arrow Left / Arrow Right | Moves focus to the day before or after (mirrored in right-to-left). |
| Arrow Up / Arrow Down | Moves focus to the same weekday a week before or after. |
| Home / End | Moves focus to the first or the last day of the week. |
| Page Up / Page Down | Moves focus to the same day a month before or after. |
| Shift + Page Up / Page Down | Moves focus to the same day a year before or after. |
| Enter / Space | Chooses the focused day; in a range, the first press starts it and the second ends it. |
| Tab | Moves focus out of the grid. |

## Related

- [Popover](popover.md): A small surface anchored to its trigger, for a short task like renaming something in place. It has no exit animation, because the trigger can be pressed again on the next frame.
- [FilterBar](filter-bar.md): A row of filters over a list. A search, a pill per quick filter that turns into a chip once it holds a value, and «+ Filter» for the rest, with the result count below. Options, date ranges and number ranges, kept in the URL through `useFilterBarParams`.
- [Input](input.md): A native text input, 28px tall, with a focus ring on keyboard focus only. `aria-invalid` reads as the invalid state, never a class of its own.
- [Button](button.md): The action element. Six variants with one intent each, eight sizes from `xs` to `icon-lg`, and `type="button"` unless asked otherwise.
