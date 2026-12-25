# FilterParams

> A filter bar of pills over a searchable list of each filter's options, with suggestions, readonly context and URL-backed state through `useFilterParams` or, with a router, `readFilterParams` and `writeFilterParams`.

```tsx
import { FilterParamsBar, useFilterParams } from "@robomous/ui-core";
import type { FilterDefinition, FilterOption, FilterValues } from "@robomous/ui-core";
```

- **Category:** Forms
- **Built on:** Radix Popover, cmdk
- **Source:** `src/components/filter-params.tsx`
- **Package:** `@robomous/ui-core@0.7.0`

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
| `filters` (required) | `FilterDefinition[]` | — | The filters the reader can add: each has an `id` (its URL parameter), a `label` and `options`. |
| `values` | `FilterValues` | — | The chosen options by filter key, to control the bar. Pair it with `onValuesChange`. |
| `defaultValues` | `FilterValues` | — | The chosen options a bar that is not controlled starts with. |
| `onValuesChange` | `(values: FilterValues) => void` | — | Runs with the new values whenever the reader adds, changes or removes a filter. |
| `addLabel` | `string` | `"Add filter"` | The label of the button that adds a filter. |
| `filterByLabel` | `string` | `"Filter by"` | The accessible name of the picker that switches between filters in the popover. |
| `searchPlaceholder` | `string` | `"Filter to…"` | The placeholder of the field that narrows a filter's options. |
| `searchLabel` | `(filter: string) => string` | `(filter) => `Search ${filter} options`` | The accessible name of the options search, from the label of the filter being edited. |
| `optionsLabel` | `(filter: string) => string` | `(filter) => `${filter} options`` | The accessible name of the list of options, from the label of the filter being edited. |
| `noMatchesLabel` | `string` | `"No matches."` | What the status region says when no option matches the text typed. |
| `matchCountLabel` | `(count: number) => string` | `(count) => `${count} ${count === 1 ? "option" : "options"}`` | What the status region says when some options match, from how many. |
| `applyLabel` | `string` | `"Apply"` | The `sr-only` word ahead of a suggestion's text: the button applies that filter. |
| `removeLabel` | `(filter: string) => string` | `(filter) => `Remove ${filter} filter`` | The accessible name of a pill's remove button, from the filter's label. |
| `fixedLabel` | `(filter: string) => string` | `(filter) => `Why ${filter} is fixed`` | The accessible name of the button of a fixed pill that shows its note, from the filter's label. |
| `filterSetLabel` | `(filter: string, option: string) => string` | `(filter, option) => `${filter} filter set to ${option}.`` | What the bar announces after a filter is set, from the filter's label and the option's. |
| `filterRemovedLabel` | `(filter: string) => string` | `(filter) => `${filter} filter removed.`` | What the bar announces after a filter is removed, from the filter's label. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

## Variants

None.

## State

- `FilterParamsBar`: controlled with `values`, uncontrolled with `defaultValues`; `onValuesChange` reports changes.

## Composition

- **Behaviour from:** `cmdk`
- **Composes:** `Button`, `Command`, `HoverCard`, `Popover`, `Select`

## Guide

> **Note: Deprecated in 0.7, removed in 0.8**
>
> Use [FilterBar](/components/filter-bar) instead: quick filters as pills, several values per
> filter, date and number ranges, a search and a result count, kept in the URL by
> `useFilterBarParams`. `FilterParamsBar`, `useFilterParams`, `readFilterParams` and
> `writeFilterParams` still work through 0.7. MIGRATION-0.7.md, *FilterParamsBar becomes FilterBar*,
> maps every prop.

Demo `examples/catalog/src/demos/filter-params/overview.tsx`:

```tsx
import { FilterParamsBar, type FilterDefinition, type FilterValues } from "@robomous/ui-core";
import { useState } from "react";

const ITEMS = [
  { status: "active", priority: "high" },
  { status: "active", priority: "medium" },
  { status: "paused", priority: "medium" },
  { status: "archived", priority: "low" },
  { status: "draft", priority: "medium" },
  { status: "draft", priority: "low" },
];

const filters: FilterDefinition[] = [
  {
    id: "status",
    label: "Status",
    options: [
      { value: "active", label: "Active" },
      { value: "paused", label: "Paused" },
      { value: "archived", label: "Archived" },
      { value: "draft", label: "Draft" },
    ],
  },
  {
    id: "priority",
    label: "Priority",
    options: [
      { value: "high", label: "High" },
      { value: "medium", label: "Medium" },
      { value: "low", label: "Low" },
    ],
  },
];

/** The bar owns the constraints, the page owns the data: read `values` to filter it. */
export default function Overview() {
  const [values, setValues] = useState<FilterValues>({ priority: "medium" });
  const shown = ITEMS.filter(
    (item) =>
      (!values.status || item.status === values.status) &&
      (!values.priority || item.priority === values.priority),
  );

  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <FilterParamsBar filters={filters} values={values} onValuesChange={setValues} />
      <p className="text-muted-foreground tabular-nums">
        {shown.length} of {ITEMS.length} items
      </p>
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
      { value: "active", label: "Active" },
      { value: "paused", label: "Paused" },
      { value: "archived", label: "Archived" },
    ],
  },
  {
    id: "priority",
    label: "Priority",
    options: [
      { value: "high", label: "High" },
      { value: "medium", label: "Medium" },
      { value: "low", label: "Low" },
    ],
  },
];

/** Left to itself: `defaultValues` sets the starting pills and `addLabel` renames the button. */
export default function Uncontrolled() {
  return (
    <FilterParamsBar
      filters={filters}
      defaultValues={{ status: "active", priority: "high" }}
      addLabel="Filter items"
    />
  );
}
```

#### Suggestions

A `suggestion` draws a dashed pill for a useful starting value, such as the one filter people reach
for first. It stays optional until pressed, then becomes an ordinary pill. Offer one or two, not
every filter.

Demo `examples/catalog/src/demos/filter-params/suggestions.tsx`:

```tsx
import { FilterParamsBar, type FilterDefinition, type FilterValues } from "@robomous/ui-core";
import { useState } from "react";

const filters: FilterDefinition[] = [
  {
    id: "status",
    label: "Status",
    options: [
      { value: "active", label: "Active" },
      { value: "paused", label: "Paused" },
      { value: "archived", label: "Archived" },
    ],
    suggestion: "archived",
  },
  {
    id: "priority",
    label: "Priority",
    options: [
      { value: "high", label: "High" },
      { value: "medium", label: "Medium" },
      { value: "low", label: "Low" },
    ],
  },
];

/** A `suggestion` draws a dashed pill for a useful starting value; it applies only when pressed. */
export default function Suggestions() {
  const [values, setValues] = useState<FilterValues>({ priority: "medium" });

  return <FilterParamsBar filters={filters} values={values} onValuesChange={setValues} />;
}
```

#### Readonly filters

A `readonly` filter shows page context that cannot be changed or removed, such as the workspace
a list is scoped to. `note` explains why in a hover card on the pill, so the reader knows where to
change it.

Demo `examples/catalog/src/demos/filter-params/readonly.tsx`:

```tsx
import { FilterParamsBar, type FilterDefinition, type FilterValues } from "@robomous/ui-core";
import { useState } from "react";

const filters: FilterDefinition[] = [
  {
    id: "workspace",
    label: "Workspace",
    options: [{ value: "main", label: "Main" }],
    readonly: true,
    note: "This page lists the items of the workspace you are in. Switch workspaces from the sidebar.",
  },
  {
    id: "status",
    label: "Status",
    options: [
      { value: "active", label: "Active" },
      { value: "paused", label: "Paused" },
      { value: "archived", label: "Archived" },
    ],
  },
];

/** A `readonly` filter shows the page's context without letting it be removed; `note` explains it. */
export default function Readonly() {
  const [values, setValues] = useState<FilterValues>({ workspace: "main" });

  return <FilterParamsBar filters={filters} values={values} onValuesChange={setValues} />;
}
```

#### In the URL

`useFilterParams` reads and writes only the parameters it is given, so removing a pill never clears
unrelated page state, and it replaces the history entry rather than pushing one. Refresh or share the
page and the filters stay. Try a filter here and look at the address bar. Server-rendered, it has no
filters until the client hydrates, then shows the address's, so the markup always matches.

Demo `examples/catalog/src/demos/filter-params/url.tsx`:

```tsx
import { FilterParamsBar, useFilterParams, type FilterDefinition } from "@robomous/ui-core";

const ITEMS = [
  { status: "active", priority: "high" },
  { status: "active", priority: "medium" },
  { status: "paused", priority: "medium" },
  { status: "paused", priority: "low" },
  { status: "archived", priority: "low" },
];

const filters: FilterDefinition[] = [
  {
    id: "status",
    label: "Status",
    options: [
      { value: "active", label: "Active" },
      { value: "paused", label: "Paused" },
      { value: "archived", label: "Archived" },
    ],
  },
  {
    id: "priority",
    label: "Priority",
    options: [
      { value: "high", label: "High" },
      { value: "medium", label: "Medium" },
      { value: "low", label: "Low" },
    ],
  },
];

/** `useFilterParams` keeps the bar in the URL: refresh or share the page and the filters stay. */
export default function Url() {
  const [values, setValues] = useFilterParams(["status", "priority"]);
  const shown = ITEMS.filter(
    (item) =>
      (!values.status || item.status === values.status) &&
      (!values.priority || item.priority === values.priority),
  );

  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <FilterParamsBar filters={filters} values={values} onValuesChange={setValues} />
      <p className="text-muted-foreground tabular-nums">
        {shown.length} of {ITEMS.length} items
      </p>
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

Every word the bar draws is a prop, for another language: `addLabel`, `filterByLabel` (the picker),
`searchPlaceholder`, `noMatchesLabel`, `applyLabel` (the `sr-only` word on a suggestion), and the
functions `searchLabel`, `optionsLabel`, `removeLabel` and `fixedLabel`, which take the filter's
label, `matchCountLabel`, which takes the count, `filterSetLabel`, which takes the filter's label
and the option's, and `filterRemovedLabel`. Each defaults to the English above.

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
- [DataTable](data-table.md): The table of the system, on TanStack Table v9, for rows the reader compares across shared columns. It sorts, filters, hides columns, selects rows and pages, each slice controlled or held for you; turned off, it is a plain table with a caption, a summary row and a frame.
