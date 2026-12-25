# FilterBar

> A row of filters over a list. A search, a pill per quick filter that turns into a chip once it holds a value, and «+ Filter» for the rest, with the result count below. Options, date ranges and number ranges, kept in the URL through `useFilterBarParams`.

```tsx
import { FilterBar, useFilterBarParams } from "@robomous/ui-core";
import type {
  FilterBarDatePreset,
  FilterBarDateRange,
  FilterBarDateRangeFilter,
  FilterBarFilter,
  FilterBarNumberPreset,
  FilterBarNumberRange,
  FilterBarNumberRangeFilter,
  FilterBarOption,
  FilterBarOptionsFilter,
  FilterBarValue,
  FilterBarValues,
} from "@robomous/ui-core";
```

- **Category:** Forms
- **Built on:** Radix Popover, Radix Dropdown Menu, cmdk, Base UI Number Field
- **Source:** `src/components/filter-bar.tsx`
- **Package:** `@robomous/ui-core@0.7.0`

## When to use

A list or a table needs several filters a reader combines and reads back at a glance, with a search beside them and a count of what matches.

## When not to use

For one choice in a form, use Select or Combobox. For free text alone, use SearchInput. For a command palette, use Command.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `FilterBar` | `filter-bar-chip`, `filter-bar-pill`, `filter-bar-trigger`, `filter-bar-remove`, `filter-bar-editor`, `filter-bar`, `filter-bar-row`, `filter-bar-search`, `filter-bar-filters`, `filter-bar-add`, `filter-bar-footer` | A row of filters over a list: a search field, a pill per quick filter, and «+ Filter» for the rest. A filter that holds a value turns, in place, into a tinted chip with its values and a remove button, and pressing the chip reopens its editor anchored to it. Under the row, the result count and Clear all. Three kinds of filter, set by `type`: `options` (a checklist with search), `date-range` (presets and a calendar) and `number-range` (quick ranges and a minimum and a maximum). The pills and chips are one toolbar: one Tab stop, the arrows, Home and End move along it, and Delete or Backspace removes the focused chip. The bar filters nothing itself: read `values` and `query` and filter the rows, and pass `resultCount`. Controlled with `values` and `onValuesChange` (`useFilterBarParams` keeps them in the URL), or left to itself with `defaultValues`; the search text likewise with `query`, `defaultQuery` and `onQueryChange`. |

Also exported: `useFilterBarParams`, `FilterBarDatePreset`, `FilterBarDateRange`, `FilterBarDateRangeFilter`, `FilterBarFilter`, `FilterBarNumberPreset`, `FilterBarNumberRange`, `FilterBarNumberRangeFilter`, `FilterBarOption`, `FilterBarOptionsFilter`, `FilterBarValue`, `FilterBarValues`.

## API

### FilterBar

Accepts everything `Omit<React.ComponentProps<"div">, "children" | "defaultValue">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `filters` (required) | `FilterBarFilter[]` | — | The filters the bar offers, in order: each has an `id`, a `label` and a `type`. |
| `values` | `FilterBarValues` | — | The applied filters by id, to control the bar. Pair it with `onValuesChange`. |
| `defaultValues` | `FilterBarValues` | — | The applied filters a bar that is not controlled starts with. |
| `onValuesChange` | `(values: FilterBarValues) => void` | — | Runs with every applied filter whenever one is set, changed or removed. A filter with no value is left out, never written as an empty array or range. |
| `query` | `string` | — | The search text, to control the field. Pair it with `onQueryChange`. |
| `defaultQuery` | `string` | — | The search text a field that is not controlled starts with. |
| `onQueryChange` | `(query: string) => void` | — | Runs with the new search text on every change, including its clear button and Clear all. |
| `showSearch` | `boolean` | `true` | Draws the search field ahead of the filters. On by default. |
| `resultCount` | `number` | — | How many rows match. Shown, and announced once it settles, under the row. |
| `totalCount` | `number` | — | How many rows there are in all, for «26 of 128 results». |
| `locale` | `string` | — | The locale dates and numbers are written in. The runtime's by default. |
| `searchLabel` | `string` | `"Search"` | The accessible name of the search field. |
| `searchPlaceholder` | `string` | `"Search…"` | The hint in the empty search field. |
| `clearSearchLabel` | `string` | `"Clear search"` | The accessible name of the search field's clear button. |
| `filtersLabel` | `string` | `"Filters"` | The accessible name of the toolbar of pills and chips. |
| `addLabel` | `string` | `"Filter"` | The text of the button that opens the filters that are not quick. |
| `moreFiltersLabel` | `string` | `"More filters"` | The heading of that menu. |
| `chipHint` | `string` | `"Enter edits the filter. Delete removes it."` | How a chip is used from the keyboard, read as the chip's description. |
| `removeLabel` | `(filter: string) => string` | `(filter) => `Remove ${filter} filter`` | The accessible name of a chip's remove button, from the filter's label. |
| `emptyValueLabel` | `string` | `"Choose…"` | What a chip says before it holds a value. |
| `clearAllLabel` | `string` | `"Clear all"` | The text of the button that removes every filter and the search text. |
| `resultsLabel` | `(count: number, total: number \| undefined) => string` | `(count, total) => total === undefined ? `${count} ${count === 1 ? "result" : "results"}` : `${count} of ${total} results`` | The result count, from the matching rows and, when `totalCount` is set, all of them. |
| `optionsSearchLabel` | `(filter: string) => string` | `(filter) => `Search ${filter}`` | The accessible name (and, with an ellipsis, the placeholder) of an options search. |
| `noMatchesLabel` | `string` | `"No matches"` | What an options list says when no option matches the search. |
| `matchCountLabel` | `(count: number) => string` | — | What an options list announces as the search narrows it, from how many options match. |
| `selectedCountLabel` | `(count: number) => string` | `(count) => (count === 0 ? "Choose one or more" : `${count} selected`)` | The footer of a checklist, from how many options are chosen. |
| `clearFilterLabel` | `string` | `"Clear"` | The button in a checklist's footer that unchecks every option. |
| `anyDateLabel` | `string` | `"Any date"` | The first choice of a date filter: no constraint. |
| `customDateLabel` | `string` | `"Custom range"` | The last choice of a date filter, which opens the calendar. |
| `fromLabel` | `string` | `"From"` | Added to the name of the first day of a custom range, which a screen reader hears. |
| `toLabel` | `string` | `"To"` | Added to the name of the last day of a custom range, which a screen reader hears. |
| `dateOrderLabel` | `string` | `"From is after To, so nothing will match."` | The error under the calendar when the range it is given starts after it ends, as a link can say. The calendar itself never makes one: it puts the two days in order. |
| `rangesLabel` | `string` | `"Quick ranges"` | The accessible name of a number filter's quick ranges. |
| `minLabel` | `string` | `"Minimum"` | The label of the minimum field. |
| `maxLabel` | `string` | `"Maximum"` | The label of the maximum field. |
| `noLimitLabel` | `string` | `"No limit"` | The hint in an empty maximum field. |
| `rangeOrderLabel` | `string` | `"The minimum is above the maximum, so nothing will match."` | The error under the number fields when the minimum is above the maximum. |
| `decrementLabel` | `(field: string) => string` | `(field) => `Decrease ${field}`` | The accessible name of a number field's minus button, from the field's label. |
| `incrementLabel` | `(field: string) => string` | `(field) => `Increase ${field}`` | The accessible name of a number field's plus button, from the field's label. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

## Variants

None.

## State

- `FilterBar`: controlled with `query`, uncontrolled with `defaultQuery`; `onQueryChange` reports changes.
- `FilterBar`: controlled with `values`, uncontrolled with `defaultValues`; `onValuesChange` reports changes.

## Composition

- **Behaviour from:** native HTML, no behaviour library
- **Composes:** `Button`, `Calendar`, `Command`, `DropdownMenu`, `Field`, `Label`, `NumberStepper`, `Popover`, `RadioGroup`, `SearchInput`, `ToggleGroup`

## Guide

Demo `examples/catalog/src/demos/filter-bar/overview.tsx`:

```tsx
import {
  Avatar,
  AvatarFallback,
  Badge,
  DataTable,
  DataTableContent,
  FilterBar,
  createDataTableColumnHelper,
  resolveFilterBarDateRange,
  type FilterBarDateRange,
  type FilterBarDateRangeFilter,
  type FilterBarFilter,
  type FilterBarNumberRange,
  type FilterBarValues,
} from "@robomous/ui-core";
import {
  BanknoteIcon,
  Building2Icon,
  CalendarIcon,
  CircleDashedIcon,
  UserRoundIcon,
  WarehouseIcon,
} from "@robomous/ui-core/icons";
import { useMemo, useState, useSyncExternalStore } from "react";

/** The demo's "today", fixed so the date presets give the same rows on every load. */
const TODAY = "2026-12-11";

function daysBefore(days: number) {
  const date = new Date(`${TODAY}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() - days);
  return date.toISOString().slice(0, 10);
}

const STATUSES = {
  paid: { label: "Paid", badge: "success", dot: "bg-success" },
  overdue: { label: "Overdue", badge: "destructive", dot: "bg-destructive" },
  pending: { label: "Pending", badge: "warning", dot: "bg-warning" },
  draft: { label: "Draft", badge: "quiet", dot: "bg-muted-foreground/50" },
} as const;

const PEOPLE = [
  { value: "lh", label: "Lucía Herrera", role: "Key accounts" },
  { value: "mr", label: "Mateo Ríos", role: "Fleet support" },
  { value: "ac", label: "Ana Cárdenas", role: "Billing" },
];

const CLIENTS = ["Delta Stores", "North Logistics", "Polar Cold Chain", "Amber Supply"];
const SITES = ["Monterrey", "Guadalajara", "Querétaro"];

type Status = keyof typeof STATUSES;

type Order = {
  id: string;
  concept: string;
  client: string;
  site: string;
  status: Status;
  owner: string;
  date: string;
  amount: number;
};

const ORDERS: Order[] = [
  ["ORD-1042", "Preventive maintenance", 0, 0, "paid", "lh", 0, 4800],
  ["ORD-1041", "Monthly fleet rental", 1, 1, "overdue", "mr", 1, 52000],
  ["ORD-1040", "Battery replacement", 2, 2, "pending", "ac", 2, 9600],
  ["ORD-1039", "LIDAR calibration", 3, 0, "paid", "mr", 4, 3200],
  ["ORD-1038", "Charging station", 0, 1, "paid", "lh", 6, 21500],
  ["ORD-1037", "Orchestration licence", 1, 2, "draft", "ac", 9, 14000],
  ["ORD-1036", "Warehouse mapping", 2, 0, "overdue", "lh", 12, 7400],
  ["ORD-1035", "WMS integration", 3, 1, "paid", "ac", 15, 38000],
  ["ORD-1034", "Gripper parts", 0, 2, "pending", "mr", 21, 2600],
  ["ORD-1033", "24/7 support", 1, 0, "paid", "lh", 27, 18000],
  ["ORD-1032", "Preventive maintenance", 2, 1, "paid", "mr", 33, 4800],
  ["ORD-1031", "Monthly fleet rental", 3, 2, "overdue", "ac", 41, 52000],
].map(([id, concept, client, site, status, owner, ago, amount]) => ({
  id: id as string,
  concept: concept as string,
  client: CLIENTS[client as number]!,
  site: SITES[site as number]!,
  status: status as Status,
  owner: owner as string,
  date: daysBefore(ago as number),
  amount: amount as number,
}));

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

const initials = (name: string) =>
  name
    .split(" ")
    .map((word) => word[0])
    .join("");

const DATE_FILTER: FilterBarDateRangeFilter = {
  id: "date",
  label: "Date",
  type: "date-range",
  quick: true,
  icon: <CalendarIcon />,
  max: TODAY,
  presets: [
    { value: "today", label: "Today", range: () => ({ from: TODAY, to: TODAY }) },
    { value: "7d", label: "Last 7 days", range: () => ({ from: daysBefore(6), to: TODAY }) },
    { value: "30d", label: "Last 30 days", range: () => ({ from: daysBefore(29), to: TODAY }) },
  ],
};

const column = createDataTableColumnHelper<Order>();
const columns = column.columns([
  column.accessor("id", {
    header: "Order",
    cell: (info) => (
      <div className="flex flex-col">
        <span className="font-medium tabular-nums">{info.getValue()}</span>
        <span className="text-muted-foreground">{info.row.original.concept}</span>
      </div>
    ),
  }),
  column.accessor("client", { header: "Client" }),
  column.accessor("status", {
    header: "Status",
    cell: (info) => (
      <Badge variant={STATUSES[info.getValue()].badge}>{STATUSES[info.getValue()].label}</Badge>
    ),
  }),
  column.accessor("amount", {
    header: "Amount",
    cell: (info) => <span className="font-medium">{money.format(info.getValue())}</span>,
    meta: { align: "end" },
  }),
]);

/** Whether the viewport is at least `sm` (640px): the Client column shows from there. */
const SM = "(min-width: 640px)";
function useSmallUp() {
  return useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia(SM);
      query.addEventListener("change", onChange);
      return () => query.removeEventListener("change", onChange);
    },
    () => window.matchMedia(SM).matches,
    () => true,
  );
}

/** Whether an order passes every filter but `skip`, which is how each option counts its rows. */
function matches(
  order: (typeof ORDERS)[number],
  values: FilterBarValues,
  query: string,
  skip = "",
) {
  for (const key of ["status", "owner", "client", "site"] as const) {
    const chosen = values[key] as string[] | undefined;
    if (key !== skip && chosen && !chosen.includes(order[key])) return false;
  }
  if (skip !== "date") {
    const { from, to } = resolveFilterBarDateRange(DATE_FILTER, values.date as FilterBarDateRange);
    if ((from && order.date < from) || (to && order.date > to)) return false;
  }
  const amount = values.amount as FilterBarNumberRange | undefined;
  if (amount?.min != null && order.amount < amount.min) return false;
  if (amount?.max != null && order.amount > amount.max) return false;
  const words = query.trim().toLowerCase();
  return !words || `${order.id} ${order.concept} ${order.client}`.toLowerCase().includes(words);
}

/** An order list with every kind of filter, the search and the count, filtering a table. */
export default function Overview() {
  const [values, setValues] = useState<FilterBarValues>({ status: ["paid", "overdue"] });
  const [query, setQuery] = useState("");
  // The FilterBar filters; the table shows what passes. A stable array per filter state.
  const rows = useMemo(
    () => ORDERS.filter((order) => matches(order, values, query)),
    [values, query],
  );
  const wide = useSmallUp();
  const count = (key: "status" | "owner" | "client" | "site", value: string) =>
    ORDERS.filter((order) => order[key] === value && matches(order, values, query, key)).length;

  const filters: FilterBarFilter[] = [
    {
      id: "status",
      label: "Status",
      type: "options",
      quick: true,
      icon: <CircleDashedIcon />,
      options: Object.entries(STATUSES).map(([value, status]) => ({
        value,
        label: status.label,
        count: count("status", value),
        icon: <span className={`size-2 rounded-full ${status.dot}`} />,
      })),
    },
    {
      id: "owner",
      label: "Owner",
      type: "options",
      quick: true,
      icon: <UserRoundIcon />,
      options: PEOPLE.map((person) => ({
        value: person.value,
        label: person.label,
        description: person.role,
        count: count("owner", person.value),
        icon: (
          <Avatar size="sm" className="size-5">
            <AvatarFallback className="text-[0.5625rem]">{initials(person.label)}</AvatarFallback>
          </Avatar>
        ),
      })),
    },
    DATE_FILTER,
    {
      id: "amount",
      label: "Amount",
      type: "number-range",
      quick: true,
      icon: <BanknoteIcon />,
      min: 0,
      step: 1000,
      format: { style: "currency", currency: "USD", maximumFractionDigits: 0 },
      presets: [
        { label: "Under $5,000", max: 5000 },
        { label: "$5,000 – $20,000", min: 5000, max: 20000 },
        { label: "Over $20,000", min: 20000 },
      ],
    },
    {
      id: "client",
      label: "Client",
      type: "options",
      icon: <Building2Icon />,
      options: CLIENTS.map((client) => ({
        value: client,
        label: client,
        count: count("client", client),
      })),
    },
    {
      id: "site",
      label: "Site",
      type: "options",
      icon: <WarehouseIcon />,
      options: SITES.map((site) => ({ value: site, label: site, count: count("site", site) })),
    },
  ];

  return (
    <div className="flex w-full flex-col gap-3">
      <FilterBar
        filters={filters}
        values={values}
        onValuesChange={setValues}
        query={query}
        onQueryChange={setQuery}
        searchPlaceholder="Search orders"
        resultCount={rows.length}
        totalCount={ORDERS.length}
        locale="en-US"
      />
      <DataTable
        columns={columns}
        data={rows}
        getRowId={(order) => order.id}
        sortable={false}
        paginated={false}
        columnVisibility={{ client: wide }}
      >
        <DataTableContent
          aria-label="Service orders"
          empty="No order matches. Remove a filter or change the search."
        />
      </DataTable>
    </div>
  );
}
```

### Usage

```tsx
import { FilterBar, useFilterBarParams, type FilterBarFilter } from "@robomous/ui-core";

const filters: FilterBarFilter[] = [
  {
    id: "status",
    label: "Status",
    type: "options",
    quick: true,
    options: [
      { value: "paid", label: "Paid" },
      { value: "overdue", label: "Overdue" },
    ],
  },
  { id: "amount", label: "Amount", type: "number-range", quick: true },
  { id: "created", label: "Created", type: "date-range" },
];

export function OrderFilters({ total, matching }: { total: number; matching: number }) {
  const params = useFilterBarParams(filters, { queryParam: "q" });
  return <FilterBar filters={filters} {...params} resultCount={matching} totalCount={total} />;
}
```

> **Note: The bar filters nothing by itself**
>
> `FilterBar` edits the constraints and shows them. Read `values` and `query` in your page, filter
> the rows (or the query you send) with them, and pass back `resultCount`. A filter with no value is
> absent from `values`, never an empty array or range.

### Composition

FilterBar is definition-driven, as FilterParamsBar was: each entry of `filters` says what it is,
and the bar draws its pill, its chip and its editor. There are no parts to assemble.

```text
FilterBar                          div[data-slot=filter-bar], a container (@container/filter-bar)
├─ filter-bar-row
│  ├─ filter-bar-search            SearchInput
│  └─ filter-bar-filters           role="toolbar"
│     ├─ filter-bar-pill           a quick filter with no value
│     │  └─ filter-bar-trigger     Popover trigger → filter-bar-editor
│     ├─ filter-bar-chip           a filter with a value (or just added)
│     │  ├─ filter-bar-trigger     Popover trigger → filter-bar-editor
│     │  └─ filter-bar-remove      the ×, a pointer target
│     └─ filter-bar-add            «+ Filter», DropdownMenu of the filters that are not quick
├─ filter-bar-editor               PopoverContent, by type:
│                                    options       Command checklist with search
│                                    date-range    RadioGroup of presets + two date Inputs
│                                    number-range  ToggleGroup of ranges + two NumberSteppers
└─ filter-bar-footer
   ├─ filter-bar-count             and a polite live region
   └─ Clear all                    Button
useFilterBarParams                 URL state without a router
readFilterBarParams,               URL state in a router's search params
writeFilterBarParams
resolveFilterBarDateRange          a date value as days, where the rows are filtered
```

A filter is `{ id, label, type, quick?, icon? }` and what its type adds:

| `type` | Adds | Value in `values` | In the URL |
| --- | --- | --- | --- |
| `options` | `options` (`value`, `label`, `description?`, `count?`, `icon?`, `keywords?`), `multiple?` | `string[]` | `?status=paid&status=overdue` |
| `date-range` | `presets?` (`value`, `label`, `range?`), `min?`, `max?` | `{ preset }` or `{ from?, to? }`, ISO dates | `?date=7d`, `?date=2026-12-01..2026-12-11` |
| `number-range` | `presets?` (`label`, `min?`, `max?`), `min?`, `max?`, `step?`, `largeStep?`, `format?` | `{ min?, max? }` | `?amount=5000..20000`, `?amount=..5000` |

### Examples

#### Options

A checklist with a search, for one value or several. An option can carry a second line
(`description`), a count of the rows it would give (`count`, which you compute), and an avatar,
an icon or a status dot (`icon`). With `multiple: false` there is at most one value and choosing
closes the editor. The chip shows two values and «+n»; its description says them all.

Demo `examples/catalog/src/demos/filter-bar/options.tsx`:

```tsx
import { FilterBar, type FilterBarFilter, type FilterBarValues } from "@robomous/ui-core";
import { CpuIcon, MapPinIcon } from "@robomous/ui-core/icons";
import { useState } from "react";

const filters: FilterBarFilter[] = [
  {
    id: "model",
    label: "Model",
    type: "options",
    quick: true,
    icon: <CpuIcon />,
    options: [
      { value: "amr-200", label: "AMR-200", description: "Pallet mover", count: 14 },
      { value: "amr-400", label: "AMR-400", description: "Heavy pallet mover", count: 6 },
      { value: "picker", label: "Picker", description: "Shelf picking arm", count: 9 },
      { value: "tug", label: "Tug", description: "Cart towing", count: 3 },
    ],
  },
  {
    // One value at most: choosing closes the editor.
    id: "site",
    label: "Site",
    type: "options",
    quick: true,
    multiple: false,
    icon: <MapPinIcon />,
    options: [
      { value: "mty", label: "Monterrey", keywords: ["MTY"] },
      { value: "gdl", label: "Guadalajara", keywords: ["GDL"] },
      { value: "qro", label: "Querétaro", keywords: ["QRO"] },
    ],
  },
];

/** Options filters: a checklist of several values, and one with `multiple: false`. */
export default function Options() {
  const [values, setValues] = useState<FilterBarValues>({ model: ["amr-200", "picker"] });
  return (
    <div className="flex w-full flex-col gap-3">
      <FilterBar filters={filters} values={values} onValuesChange={setValues} showSearch={false} />
      <pre className="rounded-md bg-muted px-3 py-2 font-mono text-xs text-muted-foreground">
        {JSON.stringify(values)}
      </pre>
    </div>
  );
}
```

#### Date range

Presets first, then a custom range chosen on a [Calendar](/components/calendar/): the first click
is the first day, the second the last, and a second day before the first swaps the two. A preset keeps its `value` in `values`
and in the URL, so a link to "Last 7 days" still means the last seven days tomorrow; give each
preset a `range()` and `resolveFilterBarDateRange` turns the value into days where the rows are
filtered. Choosing the custom range starts from the preset's days. A range a link gives with its
first day after its last is flagged under the calendar, which never makes one itself.

Demo `examples/catalog/src/demos/filter-bar/date-range.tsx`:

```tsx
import {
  FilterBar,
  resolveFilterBarDateRange,
  type FilterBarDateRange,
  type FilterBarDateRangeFilter,
  type FilterBarValues,
} from "@robomous/ui-core";
import { CalendarIcon } from "@robomous/ui-core/icons";
import { useState } from "react";

/** The demo's "today", fixed so the page reads the same on every load. */
const TODAY = "2026-12-11";

function daysBefore(days: number) {
  const date = new Date(`${TODAY}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() - days);
  return date.toISOString().slice(0, 10);
}

const created: FilterBarDateRangeFilter = {
  id: "created",
  label: "Created",
  type: "date-range",
  quick: true,
  icon: <CalendarIcon />,
  max: TODAY,
  presets: [
    { value: "today", label: "Today", range: () => ({ from: TODAY, to: TODAY }) },
    { value: "7d", label: "Last 7 days", range: () => ({ from: daysBefore(6), to: TODAY }) },
    { value: "month", label: "This month", range: () => ({ from: "2026-12-01", to: TODAY }) },
  ],
};

/**
 * A date range: presets, then a custom range chosen on a Calendar. `values` keeps the
 * preset's name; `resolveFilterBarDateRange` turns it into days where the rows are filtered.
 */
export default function DateRange() {
  const [values, setValues] = useState<FilterBarValues>({ created: { preset: "7d" } });
  const days = resolveFilterBarDateRange(created, values.created as FilterBarDateRange);
  return (
    <div className="flex w-full flex-col gap-3">
      <FilterBar
        filters={[created]}
        values={values}
        onValuesChange={setValues}
        showSearch={false}
        locale="en-US"
      />
      <pre className="rounded-md bg-muted px-3 py-2 font-mono text-xs text-muted-foreground">
        {JSON.stringify(values)}
        {"\n"}
        {days.from || days.to ? `${days.from ?? "…"} to ${days.to ?? "…"}` : "any date"}
      </pre>
    </div>
  );
}
```

#### Number range

Quick ranges, then a minimum and a maximum, either one optional. `format` writes the numbers in
the fields and on the chip (a currency, a unit), and `min`, `max` and `step` bound both fields. A
minimum above the maximum is flagged under the fields.

Demo `examples/catalog/src/demos/filter-bar/number-range.tsx`:

```tsx
import { FilterBar, type FilterBarFilter, type FilterBarValues } from "@robomous/ui-core";
import { BatteryIcon } from "@robomous/ui-core/icons";
import { useState } from "react";

const filters: FilterBarFilter[] = [
  {
    id: "battery",
    label: "Battery",
    type: "number-range",
    quick: true,
    icon: <BatteryIcon />,
    min: 0,
    max: 100,
    step: 5,
    format: { style: "unit", unit: "percent" },
    presets: [
      { label: "Low", max: 20 },
      { label: "Half or more", min: 50 },
      { label: "Full", min: 95 },
    ],
  },
];

/** A number range: quick ranges, then a minimum and a maximum, each optional. */
export default function NumberRange() {
  const [values, setValues] = useState<FilterBarValues>({ battery: { min: 20, max: 80 } });
  return (
    <div className="flex w-full flex-col gap-3">
      <FilterBar
        filters={filters}
        values={values}
        onValuesChange={setValues}
        showSearch={false}
        locale="en-US"
      />
      <pre className="rounded-md bg-muted px-3 py-2 font-mono text-xs text-muted-foreground">
        {JSON.stringify(values)}
      </pre>
    </div>
  );
}
```

#### Controlled

Pass `values` and `onValuesChange` to own the filters, and `query` and `onQueryChange` to own the
search text, when something else on the page reads or sets them.

Demo `examples/catalog/src/demos/filter-bar/controlled.tsx`:

```tsx
import { Button, FilterBar, type FilterBarFilter, type FilterBarValues } from "@robomous/ui-core";
import { useState } from "react";

const filters: FilterBarFilter[] = [
  {
    id: "state",
    label: "State",
    type: "options",
    quick: true,
    options: [
      { value: "running", label: "Running" },
      { value: "charging", label: "Charging" },
      { value: "error", label: "Error" },
    ],
  },
  {
    id: "zone",
    label: "Zone",
    type: "options",
    options: [
      { value: "inbound", label: "Inbound" },
      { value: "storage", label: "Storage" },
      { value: "outbound", label: "Outbound" },
    ],
  },
];

/** Controlled: the page owns the values and the search text, and can set them from elsewhere. */
export default function Controlled() {
  const [values, setValues] = useState<FilterBarValues>({});
  const [query, setQuery] = useState("");
  return (
    <div className="flex w-full flex-col gap-3">
      <FilterBar
        filters={filters}
        values={values}
        onValuesChange={setValues}
        query={query}
        onQueryChange={setQuery}
        searchPlaceholder="Search robots"
      />
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="outline" size="sm" onClick={() => setValues({ state: ["error"] })}>
          Show robots in error
        </Button>
        <code className="font-mono text-xs text-muted-foreground">
          {JSON.stringify({ values, query })}
        </code>
      </div>
    </div>
  );
}
```

#### Uncontrolled

Without `values` the bar keeps its own, seeded with `defaultValues`. `onValuesChange` still reports
each change.

Demo `examples/catalog/src/demos/filter-bar/uncontrolled.tsx`:

```tsx
import { FilterBar, type FilterBarFilter, type FilterBarValues } from "@robomous/ui-core";
import { useState } from "react";

const filters: FilterBarFilter[] = [
  {
    id: "priority",
    label: "Priority",
    type: "options",
    quick: true,
    options: [
      { value: "high", label: "High" },
      { value: "medium", label: "Medium" },
      { value: "low", label: "Low" },
    ],
  },
  {
    id: "assignee",
    label: "Assignee",
    type: "options",
    options: [
      { value: "me", label: "Me" },
      { value: "team", label: "My team" },
    ],
  },
];

/** Uncontrolled: the bar keeps its own values, seeded with `defaultValues`; the page listens. */
export default function Uncontrolled() {
  const [last, setLast] = useState<FilterBarValues>({ priority: ["high"] });
  return (
    <div className="flex w-full flex-col gap-3">
      <FilterBar
        filters={filters}
        defaultValues={{ priority: ["high"] }}
        onValuesChange={setLast}
        showSearch={false}
      />
      <code className="font-mono text-xs text-muted-foreground">{JSON.stringify(last)}</code>
    </div>
  );
}
```

#### In the URL

`useFilterBarParams(filters, { queryParam })` returns the props that make the bar controlled by the
address, to spread onto it. It reads and writes only the parameters its filters own, replaces the
history entry rather than pushing one, and is empty on the server and in the first render of a
hydrating client, so the markup matches. Try a filter here and look at the address bar.

Demo `examples/catalog/src/demos/filter-bar/url.tsx`:

```tsx
import { FilterBar, useFilterBarParams, type FilterBarFilter } from "@robomous/ui-core";

const ROBOTS = [
  { name: "AMR-01", state: "running", battery: 82 },
  { name: "AMR-02", state: "charging", battery: 14 },
  { name: "AMR-03", state: "running", battery: 57 },
  { name: "AMR-04", state: "error", battery: 33 },
  { name: "AMR-05", state: "running", battery: 96 },
];

const filters: FilterBarFilter[] = [
  {
    id: "state",
    label: "State",
    type: "options",
    quick: true,
    options: [
      { value: "running", label: "Running" },
      { value: "charging", label: "Charging" },
      { value: "error", label: "Error" },
    ],
  },
  {
    id: "battery",
    label: "Battery",
    type: "number-range",
    quick: true,
    min: 0,
    max: 100,
    step: 5,
    presets: [{ label: "Under 20%", max: 20 }],
  },
];

/**
 * `useFilterBarParams` keeps the bar in the URL: `?state=running&state=error&battery=..20&q=amr`.
 * Refresh or share the page and the filters stay.
 */
export default function Url() {
  const params = useFilterBarParams(filters, { queryParam: "q" });
  const { values, query = "" } = params;
  const states = values.state as string[] | undefined;
  const battery = values.battery as { min?: number; max?: number } | undefined;
  const rows = ROBOTS.filter(
    (robot) =>
      (!states || states.includes(robot.state)) &&
      (battery?.min == null || robot.battery >= battery.min) &&
      (battery?.max == null || robot.battery <= battery.max) &&
      robot.name.toLowerCase().includes(query.trim().toLowerCase()),
  );
  return (
    <div className="flex w-full flex-col gap-3">
      <FilterBar
        filters={filters}
        {...params}
        searchPlaceholder="Search robots"
        resultCount={rows.length}
        totalCount={ROBOTS.length}
      />
      <ul className="flex flex-col gap-1 text-xs">
        {rows.map((robot) => (
          <li key={robot.name} className="flex justify-between tabular-nums">
            <span className="font-medium">{robot.name}</span>
            <span className="text-muted-foreground">
              {robot.state}, {robot.battery}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
```

Under a router, leave the URL to the router: `readFilterBarParams(searchParams, filters)` and
`writeFilterBarParams(searchParams, values, filters)` are pure functions on `URLSearchParams`, with
no `"use client"`, so a loader can read the filters too.

```tsx
import { useSearchParams } from "react-router";
import { FilterBar, readFilterBarParams, writeFilterBarParams } from "@robomous/ui-core";

export function OrderFilters() {
  const [searchParams, setSearchParams] = useSearchParams();
  return (
    <FilterBar
      filters={filters}
      values={readFilterBarParams(searchParams, filters)}
      onValuesChange={(next) =>
        setSearchParams((prev) => writeFilterBarParams(prev, next, filters), { replace: true })
      }
    />
  );
}
```

#### Narrow

The bar measures its container, not the viewport. Under 28rem, a phone or a side panel, the search
takes a row of its own and the pills wrap under it.

Demo `examples/catalog/src/demos/filter-bar/narrow.tsx`:

```tsx
import { FilterBar, type FilterBarFilter } from "@robomous/ui-core";
import { CalendarIcon, CircleDashedIcon, UserRoundIcon } from "@robomous/ui-core/icons";

const filters: FilterBarFilter[] = [
  {
    id: "status",
    label: "Status",
    type: "options",
    quick: true,
    icon: <CircleDashedIcon />,
    options: [
      { value: "paid", label: "Paid" },
      { value: "overdue", label: "Overdue" },
      { value: "pending", label: "Pending" },
    ],
  },
  {
    id: "owner",
    label: "Owner",
    type: "options",
    quick: true,
    icon: <UserRoundIcon />,
    options: [
      { value: "lh", label: "Lucía Herrera" },
      { value: "mr", label: "Mateo Ríos" },
    ],
  },
  {
    id: "date",
    label: "Date",
    type: "date-range",
    quick: true,
    icon: <CalendarIcon />,
    presets: [{ value: "7d", label: "Last 7 days" }],
  },
  {
    id: "client",
    label: "Client",
    type: "options",
    options: [{ value: "delta", label: "Delta Stores" }],
  },
];

/**
 * In a narrow container, a phone or a side panel, the search takes a row of its own and the pills
 * wrap under it. The bar measures its container, not the viewport.
 */
export default function Narrow() {
  return (
    <div className="w-full max-w-[22rem] rounded-lg border p-3">
      <FilterBar
        filters={filters}
        defaultValues={{ status: ["paid", "overdue", "pending"] }}
        resultCount={18}
        totalCount={128}
      />
    </div>
  );
}
```

### Guidelines

**Do**

- Make the two to four filters people reach for first `quick`, and leave the rest to «+ Filter».
- Pass `resultCount`, and `totalCount` when it is known, so the reader sees what the filters did and a screen reader hears it.
- Give options a `count` computed with the other filters applied, so an option that would empty the list says so.
- Keep the bar in the URL with `useFilterBarParams`, or the two helpers under a router, so a filtered view is a link.
- Show an empty state in the list when nothing matches, with a way to clear.

**Don't**

- Don't use it for a form field; a filter applies as it changes, there is no submit.
- Don't make every filter quick; a row of eight pills is a form.
- Don't share one `id` between two filters; each owns its URL parameter.
- Don't call `useFilterBarParams` in an app whose router owns the URL; the router won't see the change.

### Accessibility

The pills and chips are one toolbar, named "Filters": Tab enters it once, on the item last
focused, and the arrows, Home and End move along it. A chip's accessible name is what it shows
("Status: Paid, Overdue +1", so a voice command can say it), and its description spells out every
value when some are behind "+n", then how to use it ("Enter edits the filter. Delete removes
it.", `chipHint`). Delete or
Backspace removes the focused chip: a quick filter becomes its pill again and keeps focus, and a
chip that goes hands focus to the next item. The × does the same for a pointer; it stays named
("Remove Status filter") for a touch screen reader but takes no Tab stop. Enter or a click opens
the editor in a popover named for the filter, with focus inside it, and Escape closes it and
returns focus to the chip. A filter picked from «+ Filter» opens its editor at once; closed with
no value, its chip goes and focus returns to «+ Filter». Clear all puts focus in the search.

The result count is written under the row and spoken by a polite live region once it has been
still for half a second, so typing does not chatter; arriving on the page speaks nothing. An options
list announces how many options match its search. A range whose ends are crossed is an error tied
to both fields with `aria-describedby` and `aria-invalid`. A chip enters in 160ms and leaves in
140ms, transform and opacity only, and never at mount, on a keyboard removal or under reduced
motion.

Every word the bar draws is a prop, for another language: `searchLabel`, `searchPlaceholder`,
`clearSearchLabel`, `filtersLabel`, `addLabel`, `moreFiltersLabel`, `chipHint`, `emptyValueLabel`,
`clearAllLabel`, `noMatchesLabel`, `clearFilterLabel`, `anyDateLabel`, `customDateLabel`,
`fromLabel`, `toLabel`, `dateOrderLabel`, `rangesLabel`, `minLabel`, `maxLabel`, `noLimitLabel` and
`rangeOrderLabel`, and the functions `removeLabel`, `optionsSearchLabel`, `decrementLabel` and
`incrementLabel` (from a label), `resultsLabel` (from the count and the total), `matchCountLabel`
and `selectedCountLabel` (from a count). `locale` writes the dates and numbers.

| Key | Action |
| --- | --- |
| Tab | Moves into the filters, on the item last focused, and out again. |
| Arrow Left / Arrow Right | Moves between the pills, the chips and «+ Filter». |
| Home / End | Moves to the first or the last of them. |
| Enter / Space | Opens the focused filter's editor, or the «+ Filter» menu. |
| Delete / Backspace | Removes the focused chip. |
| Escape | Closes an editor and returns focus to its chip, or clears the search. |

## Related

- [SearchInput](search-input.md): A search field with the magnifier ahead, a clear button once there is text, Escape to clear, an optional ⌘K shortcut and a loading state.
- [Command](command.md): A listbox driven from a search field the reader never leaves, inline or inside a dialog. `CommandDialog`'s title and description are `sr-only` inside the dialog, which is what names it without a visible heading.
- [Popover](popover.md): A small surface anchored to its trigger, for a short task like renaming something in place. It has no exit animation, because the trigger can be pressed again on the next frame.
- [DataTable](data-table.md): The table of the system, on TanStack Table v9, for rows the reader compares across shared columns. It sorts, filters, hides columns, selects rows and pages, each slice controlled or held for you; turned off, it is a plain table with a caption, a summary row and a frame.
- [FilterParams](filter-params.md): A filter bar of pills over a searchable list of each filter's options, with suggestions, readonly context and URL-backed state through `useFilterParams` or, with a router, `readFilterParams` and `writeFilterParams`.
