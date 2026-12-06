# FilterParams

> A filter bar of pills over a searchable list of each filter's options, with suggestions, readonly context and URL-backed state through `useFilterParams` or, with a router, `readFilterParams` and `writeFilterParams`.

```tsx
import { FilterParamsBar, useFilterParams } from "@robomous/ui-core";
import type { FilterDefinition, FilterOption, FilterValues } from "@robomous/ui-core";
```

- **Category:** Forms
- **Built on:** Radix Popover, cmdk
- **Source:** `src/components/filter-params.tsx`
- **Package:** `@robomous/ui-core@0.6.0`

## When to use

A list page needs its active filters shown as pills, shared as a link and kept when the page reloads.

## When not to use

For free-text search, use SearchInput beside it. For one value in a form, use Select or Combobox.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `FilterParamsBar` | `filter-params-bar`, `filter-params-pill`, `filter-params-suggestion` | A filter bar: an Add filter button and one pill per applied filter. The button opens a searchable list of the chosen filter's options, with a picker to switch filters in the same place. Controlled with `values` and `onValuesChange` — pair it with `useFilterParams` to keep the state in the URL — or left to itself with `defaultValues`. |

Also exported: `useFilterParams`, `FilterDefinition`, `FilterOption`, `FilterValues`.

## API

### FilterParamsBar

Accepts everything `Omit<React.ComponentProps<"div">, "children">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `filters` (required) | `FilterDefinition[]` | — | — |
| `values` | `FilterValues` | — | — |
| `defaultValues` | `FilterValues` | — | — |
| `onValuesChange` | `(values: FilterValues) => void` | — | — |
| `addLabel` | `string` | `"Add filter"` | — |
| `className` | `string` | — | — |

## Variants

None.

## State

- `FilterParamsBar`: controlled with `values`, uncontrolled with `defaultValues`; `onValuesChange` reports changes.

## Composition

- **Behaviour from:** `cmdk`
- **Composes:** `Button`, `Command`, `HoverCard`, `Popover`, `Select`

## Guide

Demo `examples/catalog/src/demos/filter-params/overview.tsx`:

```tsx
import {
  Badge,
  FilterParamsBar,
  type FilterDefinition,
  type FilterValues,
} from "@robomous/ui-core";
import { useState } from "react";

const RUNS = [
  { id: "run-0419", model: "detector-v3.3-rc", status: "running", epoch: "42/60", map: "0.68" },
  { id: "run-0412", model: "detector-v3.2", status: "finished", epoch: "60/60", map: "0.71" },
  { id: "run-0408", model: "detector-v3.2", status: "diverged", epoch: "14/60", map: "0.12" },
  { id: "run-0405", model: "segmenter-v1.4", status: "finished", epoch: "80/80", map: "0.59" },
  { id: "run-0421", model: "detector-v3.1", status: "queued", epoch: "0/60", map: "n/a" },
];

const filters: FilterDefinition[] = [
  {
    id: "status",
    label: "Status",
    options: [
      { value: "running", label: "Running" },
      { value: "finished", label: "Finished" },
      { value: "diverged", label: "Diverged" },
      { value: "queued", label: "Queued" },
    ],
    suggestion: "diverged",
  },
  {
    id: "model",
    label: "Model",
    options: [
      { value: "detector-v3.3-rc", label: "detector-v3.3-rc" },
      { value: "detector-v3.2", label: "detector-v3.2" },
      { value: "detector-v3.1", label: "detector-v3.1" },
      { value: "segmenter-v1.4", label: "segmenter-v1.4" },
    ],
  },
];

const tone = {
  running: "info",
  finished: "success",
  diverged: "destructive",
  queued: "quiet",
} as const;

/** The bar owns the constraints, the page owns the data: filter the rows from `values`. */
export default function Overview() {
  const [values, setValues] = useState<FilterValues>({ model: "detector-v3.2" });
  const shown = RUNS.filter(
    (run) =>
      (!values.status || run.status === values.status) &&
      (!values.model || run.model === values.model),
  );

  return (
    <div className="w-full max-w-lg overflow-hidden rounded-xl border">
      <div className="flex flex-col gap-3 border-b p-4">
        <div className="flex items-baseline justify-between">
          <h3 className="text-sm font-medium">Training runs</h3>
          <span className="text-muted-foreground tabular-nums">
            {shown.length} of {RUNS.length}
          </span>
        </div>
        <FilterParamsBar filters={filters} values={values} onValuesChange={setValues} />
      </div>
      <ul className="flex flex-col divide-y">
        {shown.map((run) => (
          <li key={run.id} className="flex items-center gap-3 px-4 py-2.5">
            <span className="flex min-w-0 flex-col gap-0.5">
              <span className="font-mono font-medium">{run.id}</span>
              <span className="truncate text-muted-foreground">{run.model}</span>
            </span>
            <span className="ml-auto flex flex-col items-end gap-0.5 text-muted-foreground tabular-nums">
              <span>mAP {run.map}</span>
              <span>epoch {run.epoch}</span>
            </span>
            <Badge variant={tone[run.status as keyof typeof tone]} className="w-[4.5rem]">
              {run.status}
            </Badge>
          </li>
        ))}
        {shown.length === 0 && (
          <li className="px-4 py-8 text-center text-muted-foreground">
            No runs match these filters.
          </li>
        )}
      </ul>
    </div>
  );
}
```

### Usage

```tsx
import { FilterParamsBar, useFilterParams, type FilterDefinition } from "@robomous/ui-core";

const filters: FilterDefinition[] = [
  {
    id: "status",
    label: "Status",
    options: [
      { value: "running", label: "Running" },
      { value: "finished", label: "Finished" },
    ],
  },
];

export function RunFilters() {
  const [values, setValues] = useFilterParams(["status"]);
  return <FilterParamsBar filters={filters} values={values} onValuesChange={setValues} />;
}
```

> **Note: The bar filters nothing by itself**
>
> `FilterParamsBar` only edits the constraints. Read `values` in your page and filter the rows (or
> the query) with it. Each filter's `id` is the URL parameter it owns, and picking a selected option
> again clears it.

### Composition

```text
FilterParamsBar
├─ Popover → Select (filter) + cmdk list (options)
└─ pills: applied, suggested, readonly
useFilterParams                      URL state without a router
readFilterParams, writeFilterParams  URL state in a router's search params
```

### Examples

#### Uncontrolled

Without `values` the bar keeps its own state. Seed it with `defaultValues`, a map of filter id to
option value, and rename the button with `addLabel` when "Add filter" is too generic. Use this when
nothing else on the page reads the filters.

Demo `examples/catalog/src/demos/filter-params/uncontrolled.tsx`:

```tsx
import { FilterParamsBar, type FilterDefinition } from "@robomous/ui-core";

const filters: FilterDefinition[] = [
  {
    id: "status",
    label: "Status",
    options: [
      { value: "running", label: "Running" },
      { value: "finished", label: "Finished" },
      { value: "diverged", label: "Diverged" },
      { value: "queued", label: "Queued" },
    ],
  },
  {
    id: "model",
    label: "Model",
    options: [
      { value: "detector-v3.2", label: "detector-v3.2" },
      { value: "detector-v3.1", label: "detector-v3.1" },
      { value: "segmenter-v1.4", label: "segmenter-v1.4" },
    ],
  },
  {
    id: "node",
    label: "GPU node",
    options: [
      { value: "gpu-a10g-01", label: "gpu-a10g-01" },
      { value: "gpu-a10g-02", label: "gpu-a10g-02" },
      { value: "gpu-h100-01", label: "gpu-h100-01" },
    ],
  },
];

/** Left to itself: `defaultValues` sets the starting pills and `addLabel` renames the button. */
export default function Uncontrolled() {
  return (
    <div className="flex w-full max-w-lg flex-col gap-3 rounded-xl border p-4">
      <div className="flex items-baseline justify-between">
        <h3 className="text-sm font-medium">Run history</h3>
        <span className="text-muted-foreground">run-0405 to run-0421</span>
      </div>
      <FilterParamsBar
        filters={filters}
        defaultValues={{ model: "detector-v3.2", node: "gpu-a10g-01" }}
        addLabel="Filter runs"
      />
    </div>
  );
}
```

#### Suggestions

A `suggestion` draws a dashed pill for a useful starting value, such as the one filter people reach
for first. It stays optional until pressed, then becomes an ordinary pill. Offer one or two, not
every filter.

Demo `examples/catalog/src/demos/filter-params/suggestions.tsx`:

```tsx
import {
  Badge,
  FilterParamsBar,
  type FilterDefinition,
  type FilterValues,
} from "@robomous/ui-core";
import { useState } from "react";

const FRAMES = [
  {
    id: "cam-b07",
    where: "Dock A",
    site: "mty",
    state: "online",
    image: "/assets/frames/dock.svg",
  },
  {
    id: "cam-a12",
    where: "Aisle 14",
    site: "mty",
    state: "online",
    image: "/assets/frames/aisle.svg",
  },
  {
    id: "cam-c03",
    where: "Sorting line",
    site: "mty",
    state: "offline",
    image: "/assets/frames/conveyor.svg",
  },
  {
    id: "cam-g03",
    where: "Rack row 6",
    site: "gdl",
    state: "online",
    image: "/assets/frames/aisle-3.svg",
  },
  {
    id: "cam-g05",
    where: "Dock C",
    site: "gdl",
    state: "offline",
    image: "/assets/frames/dock-2.svg",
  },
  {
    id: "cam-q01",
    where: "Truck yard",
    site: "qro",
    state: "online",
    image: "/assets/frames/yard.svg",
  },
];

const filters: FilterDefinition[] = [
  {
    id: "site",
    label: "Site",
    options: [
      { value: "mty", label: "Monterrey DC-2" },
      { value: "gdl", label: "Guadalajara Hub" },
      { value: "qro", label: "Querétaro Hub" },
    ],
  },
  {
    id: "state",
    label: "Stream",
    options: [
      { value: "online", label: "Online" },
      { value: "offline", label: "Offline" },
    ],
    suggestion: "offline",
  },
];

/** A `suggestion` draws a dashed pill for a useful starting value; it applies only when pressed. */
export default function Suggestions() {
  const [values, setValues] = useState<FilterValues>({ site: "mty" });
  const shown = FRAMES.filter(
    (frame) =>
      (!values.site || frame.site === values.site) &&
      (!values.state || frame.state === values.state),
  );

  return (
    <div className="w-full max-w-md overflow-hidden rounded-xl border">
      <div className="border-b p-4">
        <FilterParamsBar filters={filters} values={values} onValuesChange={setValues} />
      </div>
      {shown.length > 0 ? (
        <ul className="grid grid-cols-3 gap-3 p-4">
          {shown.map((frame) => (
            <li key={frame.id} className="flex flex-col gap-1.5">
              <img
                src={frame.image}
                alt={`Latest frame from ${frame.id}, ${frame.where}`}
                loading="lazy"
                className={`aspect-[3/2] w-full rounded-md object-cover outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10 ${frame.state === "offline" ? "opacity-50 grayscale" : ""}`}
              />
              <span className="flex items-center justify-between gap-1">
                <span className="truncate font-mono">{frame.id}</span>
                <Badge variant={frame.state === "online" ? "success" : "destructive"}>
                  {frame.state}
                </Badge>
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="px-4 py-8 text-center text-muted-foreground">No streams match.</p>
      )}
    </div>
  );
}
```

#### Readonly filters

A `readonly` filter shows page context that cannot be changed or removed, such as the site
a list is scoped to. `note` explains why in a hover card on the pill, so the reader knows where to
change it.

Demo `examples/catalog/src/demos/filter-params/readonly.tsx`:

```tsx
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  FilterParamsBar,
  type FilterDefinition,
  type FilterValues,
} from "@robomous/ui-core";
import { useState } from "react";

const portrait = (slug: string) => `/assets/people/${slug}.svg`;

const PEOPLE = {
  daniel: { name: "Daniel Okafor", initials: "DO", photo: portrait("daniel-okafor") },
  mei: { name: "Mei Tanaka", initials: "MT", photo: portrait("mei-tanaka") },
  hannah: { name: "Hannah Kim", initials: "HK", photo: portrait("hannah-kim") },
};

const RUNS = [
  { id: "run-0419", author: "daniel", model: "detector-v3.3-rc", date: "Oct 28, 14:32" },
  { id: "run-0412", author: "mei", model: "detector-v3.2", date: "Oct 21, 09:05" },
  { id: "run-0408", author: "hannah", model: "segmenter-v1.4", date: "Oct 17, 18:47" },
  { id: "run-0405", author: "daniel", model: "detector-v3.2", date: "Oct 14, 11:20" },
] as const;

const filters: FilterDefinition[] = [
  {
    id: "site",
    label: "Site",
    options: [{ value: "mty", label: "Monterrey DC-2" }],
    readonly: true,
    note: "This page lists the runs of the site you are in. Switch sites from the sidebar.",
  },
  {
    id: "author",
    label: "Started by",
    options: Object.entries(PEOPLE).map(([value, person]) => ({ value, label: person.name })),
  },
];

/** A `readonly` filter shows the page's context without letting it be removed; `note` explains it. */
export default function Readonly() {
  const [values, setValues] = useState<FilterValues>({ site: "mty" });
  const shown = RUNS.filter((run) => !values.author || run.author === values.author);

  return (
    <div className="w-full max-w-md overflow-hidden rounded-xl border">
      <div className="border-b p-4">
        <FilterParamsBar filters={filters} values={values} onValuesChange={setValues} />
      </div>
      <ul className="flex flex-col divide-y">
        {shown.map((run) => {
          const person = PEOPLE[run.author];
          return (
            <li key={run.id} className="flex items-center gap-3 px-4 py-2.5">
              <Avatar size="sm">
                <AvatarImage src={person.photo} alt="" />
                <AvatarFallback>{person.initials}</AvatarFallback>
              </Avatar>
              <span className="flex min-w-0 flex-col gap-0.5">
                <span className="font-medium">{person.name}</span>
                <span className="truncate font-mono text-muted-foreground">
                  {run.id} · {run.model}
                </span>
              </span>
              <span className="ml-auto text-muted-foreground tabular-nums">{run.date}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
```

#### In the URL

`useFilterParams` reads and writes only the parameters it is given, so removing a pill never clears
unrelated page state, and it replaces the history entry rather than pushing one. Refresh or share the
page and the filters stay. Try a filter here and look at the address bar. Server-rendered, it has no
filters until the client hydrates, then shows the address's, so the markup always matches.

Demo `examples/catalog/src/demos/filter-params/url.tsx`:

```tsx
import { Badge, FilterParamsBar, useFilterParams, type FilterDefinition } from "@robomous/ui-core";

const robots = [
  { id: "rb-04", name: "Nova", site: "mty", state: "docked", battery: 100 },
  { id: "rb-07", name: "Atlas", site: "mty", state: "on-mission", battery: 82 },
  { id: "rb-12", name: "Kestrel", site: "gdl", state: "on-mission", battery: 64 },
  { id: "rb-15", name: "Vega", site: "qro", state: "charging", battery: 38 },
  { id: "rb-19", name: "Orca", site: "ldo", state: "docked", battery: 91 },
];

const filters: FilterDefinition[] = [
  {
    id: "site",
    label: "Site",
    options: [
      { value: "mty", label: "Monterrey DC-2" },
      { value: "gdl", label: "Guadalajara DC-1" },
      { value: "ldo", label: "Laredo Cross-dock" },
      { value: "qro", label: "Querétaro Hub" },
    ],
  },
  {
    id: "state",
    label: "State",
    options: [
      { value: "docked", label: "Docked" },
      { value: "on-mission", label: "On mission" },
      { value: "charging", label: "Charging" },
    ],
  },
];

/** `useFilterParams` keeps the bar in the URL: refresh or share the page and the filters stay. */
export default function Url() {
  const [values, setValues] = useFilterParams(["site", "state"]);
  const shown = robots.filter(
    (robot) =>
      (!values.site || robot.site === values.site) &&
      (!values.state || robot.state === values.state),
  );

  return (
    <div className="w-full max-w-md overflow-hidden rounded-xl border">
      <div className="flex flex-col gap-3 border-b p-4">
        <div className="flex items-baseline justify-between">
          <h3 className="text-sm font-medium">Fleet</h3>
          <span className="text-muted-foreground tabular-nums">
            {shown.length} of {robots.length} robots
          </span>
        </div>
        <FilterParamsBar filters={filters} values={values} onValuesChange={setValues} />
      </div>
      <ul className="flex flex-col divide-y">
        {shown.map((robot) => (
          <li key={robot.id} className="flex items-center gap-3 px-4 py-2.5">
            <span className="font-mono text-muted-foreground">{robot.id}</span>
            <span className="font-medium">{robot.name}</span>
            <span className="ml-auto text-muted-foreground tabular-nums">{robot.battery}%</span>
            <Badge variant={robot.state === "on-mission" ? "info" : "quiet"} className="w-20">
              {robot.state}
            </Badge>
          </li>
        ))}
        {shown.length === 0 && (
          <li className="px-4 py-8 text-center text-muted-foreground">No robots match.</li>
        )}
      </ul>
    </div>
  );
}
```

#### With a router

`useFilterParams` calls `history.replaceState` itself, and a router never hears about that: its
`useSearchParams`, loaders and revalidation keep the old URL. In an app with a router, leave the
URL to the router and use the two helpers it needs. They are pure functions on `URLSearchParams`:
`readFilterParams(searchParams, ids)` returns the values of the ids you name, and
`writeFilterParams(searchParams, values, ids)` returns a copy with those ids set, or removed when
empty, and every other parameter left where it was. This is React Router in Data Mode; the package
imports no router, so `react-router` is your dependency, not ours.

```ts
function readFilterParams(
  searchParams: Pick<URLSearchParams, "get">,
  ids: readonly string[],
): FilterValues;

function writeFilterParams(
  searchParams: URLSearchParams | string,
  values: FilterValues,
  ids: readonly string[],
): URLSearchParams;
```

```tsx
import { useSearchParams } from "react-router";
import { FilterParamsBar, readFilterParams, writeFilterParams } from "@robomous/ui-core";

const IDS = ["status", "model"];

export function RunFilters() {
  const [searchParams, setSearchParams] = useSearchParams();
  return (
    <FilterParamsBar
      filters={filters}
      values={readFilterParams(searchParams, IDS)}
      onValuesChange={(next) =>
        setSearchParams((prev) => writeFilterParams(prev, next, IDS), { replace: true })
      }
    />
  );
}
```

`replace: true` keeps what `useFilterParams` does: the back button leaves the page, not the last
click. The same helpers read the filters in a route's `loader`, which is where the rows should be
filtered, so the page and the data agree on one URL:

```tsx
export async function loader({ request }: LoaderFunctionArgs) {
  const { status, model } = readFilterParams(new URL(request.url).searchParams, IDS);
  return { runs: await listRuns({ status, model }) };
}
```

`readFilterParams` only needs a `get` method, so a read-only `URLSearchParams`, such as the one
Next.js's `useSearchParams()` returns, is read as it is, and `writeFilterParams` takes a query
string as well (`searchParams.toString()`), then hands back a `URLSearchParams` for that router's
own navigation call. Never write the result with `history` directly.

Without a router, nothing else is needed: `useFilterParams` is these two helpers, the address bar
and a `popstate` listener.

### Guidelines

**Do**

- Use it on list pages where the active constraints should be visible, linkable and kept on refresh.
- Keep filter labels to a word or two, and option labels specific enough to read without reopening.
- Pair it with `useFilterParams`, or with `readFilterParams` and `writeFilterParams` under a router, so a filtered view can be shared as a link.
- Show an empty state in the list when no row matches the filters.

**Don't**

- Don't use it for free-text search; use a `SearchInput` beside it.
- Don't offer a filter with only one option unless it is `readonly` context.
- Don't give every filter a `suggestion`; the dashed pills become noise.
- Don't share one parameter id between two filters; each `id` owns its URL parameter.
- Don't call `useFilterParams` in an app whose router owns the URL; the router won't see the change.

### Accessibility

Each applied pill has a remove button named for its filter, such as "Remove Status filter", and a
suggestion announces as "Apply Status Diverged". A readonly pill with a `note` has an info button named
"Why Workspace is fixed" that opens its hover card on keyboard focus and is described by the note,
so it is read without the card. Opening Add filter puts focus in the search, named for the active
filter ("Search Status options"); choosing a filter in the picker moves focus back to it. The list
reports which option is applied, and how many match or that none do. Choosing or removing a filter
is announced ("Status filter set to Running."), and when a pill's own button goes away, focus
moves to Add filter instead of falling to the page. Escape closes the popover without changing
anything and returns focus to Add filter.

| Key | Action |
| --- | --- |
| Enter / Space | Opens Add filter, or presses a pill's remove or suggestion button. |
| Arrow Down / Arrow Up | Moves the highlight through the options. |
| Enter | Applies the highlighted option, or clears it if it is already applied, and closes. |
| Escape | Closes the options without changing anything. |
| Tab | Moves between Add filter and each pill's button. |

## Related

- [SearchInput](search-input.md): A search field with the magnifier ahead, a clear button once there is text, Escape to clear, an optional ⌘K shortcut and a loading state.
- [Select](select.md): A listbox behind a button, with two trigger heights and a `multiline` mode for a value too long to clamp to one line.
- [Combobox](combobox.md): A filterable list behind a text input. State lives in bare `data-open` / `data-highlighted` attributes; the visuals are ours.
- [Table](table.md): A native table in a rounded card that is also its horizontal scroller, with hairlines between rows only. The header reads quieter than the data, and a TableFrame can seat it on a muted tray under a title.
