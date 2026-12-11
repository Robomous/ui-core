# FilterParams

> A one-row filter bar with one token per filter, a "+n" chip for what does not fit, a two-level Filter menu, filters that hold several values, suggestions, readonly context and URL-backed state through `useFilterParams` or, with a router, `readFilterParams` and `writeFilterParams`.

```tsx
import { FilterParamsBar, useFilterParams } from "@robomous/ui-core";
import type {
  FilterDefinition,
  FilterOption,
  FilterParamsOptions,
  FilterValues,
} from "@robomous/ui-core";
```

- **Category:** Forms
- **Built on:** Radix Popover, cmdk, vaul
- **Source:** `src/components/filter-params.tsx`
- **Package:** `@robomous/ui-core@0.6.0`

## When to use

A list page needs its active filters shown on one row, shared as a link and kept when the page reloads.

## When not to use

For free-text search, use SearchInput beside it. For one value in a form, use Select or Combobox.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `FilterParamsBar` | `filter-params-pill`, `filter-params-token-body`, `filter-params-suggestion`, `filter-params-more`, `filter-params-bar`, `filter-params-clear`, `filter-params-ruler` | A filter bar: one token per applied filter on a single row that never wraps. The Filter button opens a menu of the filters and then of a filter's values, and typing in it finds any value at once. Each token opens an editor of its own filter's values. Tokens that do not fit, or past five, collapse into a "+n" chip whose list (a drawer on a phone) edits or removes each in place. The row is an APG toolbar: arrows move between its parts, Delete or Backspace removes the focused token. Controlled with `values` and `onValuesChange` — pair it with `useFilterParams` to keep the state in the URL — or left to itself with `defaultValues`. |

Also exported: `useFilterParams`, `FilterDefinition`, `FilterOption`, `FilterParamsOptions`, `FilterValues`.

## API

### FilterParamsBar

Accepts everything `Omit<React.ComponentProps<"div">, "children">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `filters` (required) | `FilterDefinition[]` | — | The filters the reader can add: each has an `id` (its URL parameter), a `label` and `options`. |
| `values` | `FilterValues` | — | The applied values by filter id, to control the bar: a string for a filter that holds one value, a list for a `multiple` one. Pair it with `onValuesChange`. |
| `defaultValues` | `FilterValues` | — | The applied values a bar that is not controlled starts with. |
| `onValuesChange` | `(values: FilterValues) => void` | — | Runs with the new values whenever the reader adds, changes or removes a filter. A filter that holds one value comes as a string, a `multiple` one as a list in its options' order; a removed filter is `undefined`. |
| `resultSummary` | `string` | — | What the filtered list holds now, such as "12 of 20 robots". The bar announces it politely once it stops changing, so a reader who removes a filter hears what that did. Nothing is drawn; show the count on the page yourself. |
| `"aria-label"` | `string` | `"Filters"` | The accessible name of the row, an APG toolbar. |
| `addLabel` | `string` | `"Filter"` | The label of the button that opens the Filter menu. |
| `filterByLabel` | `string` | `"Filter by"` | The accessible name of the Filter menu's search and of its list of filters. |
| `searchPlaceholder` | `string` | — | The placeholder of the Filter menu's search. Defaults to `filterByLabel` and the first three filters' labels: "Filter by status, zone, battery…". |
| `searchLabel` | `(filter: string) => string` | `(filter) => `Search ${filter} options`` | The accessible name of a filter's value search, from the filter's label. |
| `optionsLabel` | `(filter: string) => string` | `(filter) => `${filter} options`` | The accessible name of a filter's list of values, from the filter's label. |
| `noMatchesLabel` | `string` | `"No matches."` | What the status region says when no option matches the text typed. |
| `matchCountLabel` | `(count: number) => string` | `(count) => `${count} ${count === 1 ? "option" : "options"}`` | What the status region says when some options match, from how many. |
| `applyLabel` | `string` | `"Apply"` | The `sr-only` word ahead of a suggestion's text: the button applies that filter. |
| `removeLabel` | `(filter: string) => string` | `(filter) => `Remove ${filter} filter`` | The accessible name of a token's remove button, from the filter's label. |
| `fixedLabel` | `(filter: string) => string` | `(filter) => `Why ${filter} is fixed`` | The accessible name of the button of a fixed token that shows its note, from the filter's label. |
| `filterSetLabel` | `(filter: string, option: string) => string` | `(filter, option) => `${filter} filter set to ${option}.`` | What the bar announces after a filter is set, from the filter's label and its values' labels, joined with commas. |
| `filterRemovedLabel` | `(filter: string) => string` | `(filter) => `${filter} filter removed.`` | What the bar announces after a filter is removed, from the filter's label. |
| `editLabel` | `(filter: string) => string` | `(filter) => `Edit ${filter} filter`` | The accessible name of a token's editor, from the filter's label. |
| `editHint` | `string` | `"Enter edits it. Delete removes it."` | How a token, or a row of the "+n" list, is used from the keyboard, read as its description. |
| `touchHint` | `string` | `"Tap one to edit it."` | What the "+n" drawer says on a phone, where there is no keyboard to mention. |
| `moreLabel` | `(count: number) => string` | `(count) => `${count} more ${count === 1 ? "filter" : "filters"}`` | The accessible name of the "+n" chip and the title of its list, from how many it holds. |
| `hiddenLabel` | `string` | `"Hidden filters"` | The accessible name of the list of hidden filters behind "+n". |
| `removeAllLabel` | `(count: number) => string` | `(count) => `Remove these ${count}`` | The button under the "+n" list that removes every filter in it, from how many. |
| `clearLabel` | `string` | `"Clear"` | The button at the end of the row that removes every filter that can be removed. |
| `clearedLabel` | `string` | `"All filters cleared."` | What the bar announces after Clear. |
| `backLabel` | `string` | `"Back to all filters"` | The accessible name of the button that steps back from a filter's values to the filters. |
| `clearFilterLabel` | `(filter: string) => string` | `(filter) => `Clear ${filter}`` | The button under a filter's values that removes it, from the filter's label. |
| `anyLabel` | `string` | `"Any"` | What the Filter menu shows beside a filter that holds nothing. |
| `pickOneLabel` | `string` | `"Pick one"` | The hint beside a filter's values when it holds one. |
| `pickAnyLabel` | `string` | `"Pick any"` | The hint beside a filter's values when it holds several (`multiple`). |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

## Variants

None.

## State

- `FilterParamsBar`: controlled with `values`, uncontrolled with `defaultValues`; `onValuesChange` reports changes.

## Composition

- **Behaviour from:** `cmdk`
- **Composes:** `Button`, `Command`, `Drawer`, `HoverCard`, `Popover`

## Guide

Demo `examples/catalog/src/demos/filter-params/overview.tsx`:

```tsx
import {
  FilterParamsBar,
  filterValueList,
  type FilterDefinition,
  type FilterValues,
} from "@robomous/ui-core";
import { useState } from "react";

const ROBOTS = [
  { status: "running", env: "prod", type: "amr", zone: "b" },
  { status: "running", env: "prod", type: "arm", zone: "b" },
  { status: "paused", env: "prod", type: "amr", zone: "a" },
  { status: "failed", env: "prod", type: "arm", zone: "c" },
  { status: "running", env: "prod", type: "sorter", zone: "c" },
  { status: "paused", env: "prod", type: "sorter", zone: "d" },
  { status: "running", env: "prod", type: "forklift", zone: "a" },
  { status: "running", env: "staging", type: "amr", zone: "b" },
  { status: "paused", env: "staging", type: "sorter", zone: "c" },
  { status: "failed", env: "staging", type: "forklift", zone: "a" },
];

const filters: FilterDefinition[] = [
  {
    id: "status",
    label: "Status",
    multiple: true,
    options: [
      { value: "running", label: "Running" },
      { value: "paused", label: "Paused" },
      { value: "failed", label: "Failed" },
    ],
  },
  {
    id: "env",
    label: "Environment",
    options: [
      { value: "prod", label: "prod" },
      { value: "staging", label: "staging" },
    ],
  },
  {
    id: "type",
    label: "Robot type",
    multiple: true,
    options: [
      { value: "amr", label: "AMR" },
      { value: "arm", label: "Picking arm", short: "Arm" },
      { value: "sorter", label: "Sorter" },
      { value: "forklift", label: "Autonomous forklift", short: "Forklift" },
    ],
  },
  {
    id: "zone",
    label: "Zone",
    multiple: true,
    options: [
      { value: "a", label: "A · Inbound", short: "A" },
      { value: "b", label: "B · Picking", short: "B" },
      { value: "c", label: "C · Packing", short: "C" },
      { value: "d", label: "D · Dispatch", short: "D" },
    ],
  },
];

type Robot = (typeof ROBOTS)[number];

/** The bar owns the constraints, the page owns the data: read `values` to filter it. */
export default function Overview() {
  const [values, setValues] = useState<FilterValues>({
    status: ["running", "paused"],
    env: "prod",
  });
  const shown = ROBOTS.filter((robot) =>
    filters.every((filter) => {
      const picked = filterValueList(values[filter.id]);
      return !picked.length || picked.includes(robot[filter.id as keyof Robot]);
    }),
  );
  const summary = `${shown.length} of ${ROBOTS.length} robots`;

  return (
    <div className="flex w-full max-w-lg min-w-0 flex-col gap-3">
      <FilterParamsBar
        filters={filters}
        values={values}
        onValuesChange={setValues}
        resultSummary={summary}
      />
      <p className="text-muted-foreground tabular-nums">{summary}</p>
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
    multiple: true,
    options: [
      { value: "running", label: "Running" },
      { value: "paused", label: "Paused" },
    ],
  },
  {
    id: "env",
    label: "Environment",
    options: [
      { value: "prod", label: "prod" },
      { value: "staging", label: "staging" },
    ],
  },
];

export function RobotFilters() {
  const [values, setValues] = useFilterParams(["status", "env"], { multiple: ["status"] });
  return <FilterParamsBar filters={filters} values={values} onValuesChange={setValues} />;
}
```

> **Note: The bar filters nothing by itself**
>
> `FilterParamsBar` only edits the constraints. Read `values` in your page and filter the rows (or
> the query) with it. Each filter's `id` is the URL parameter it owns. A filter holds one value, a
> string, unless it is `multiple`; then it holds a list. `filterValueList(values.status)` reads
> either shape as a list.

### Composition

```text
FilterParamsBar                      role="toolbar", one row that never wraps
├─ Filter → Popover → cmdk           the filters, then a filter's values; typing finds any value
├─ tokens, one per applied filter    each opens a Popover with its filter's values
├─ "+n"                              Popover (Drawer on a phone): the hidden tokens, edited in place
├─ suggestions                       dashed, while the row has room
└─ Clear
useFilterParams                      URL state without a router
readFilterParams, writeFilterParams  URL state in a router's search params
filterValueList                      a value as a list, whichever shape it came in
```

### Examples

#### One token per filter

A filter is one token however many values it holds: "Status Running, Paused", or "Robot type AMR
+2" once the list is too long to read at a glance. The token's accessible name starts with what it
shows and then lists every value in full when the summary shortened them.
Press a token to edit its filter in place. Give an option a `short` when its label is long ("A ·
Inbound" shows as "A" in a token that lists several).

`Filter` opens the filters first, each with what it holds. Choose one to see its values, or type to
skip the step: "zone b" or "fail" finds the value in whichever filter has it. A filter without
`multiple` takes one value and closes the menu when it is picked; a `multiple` one keeps the menu
open while values are added or removed.

Pass `resultSummary`, such as "12 of 20 robots", and the bar announces it politely once it stops
changing, so a screen reader hears what a removal did. The bar draws nothing for it.

#### The row never wraps

The bar stays on one line at any width. Tokens that do not fit, and any past the fifth, collapse
into a "+n" chip. It opens a list of the hidden filters beside the row with a pointer, and a bottom
drawer on a phone; each is edited or removed there. Removing frees room, and the tokens slide into
it.

Demo `examples/catalog/src/demos/filter-params/overflow.tsx`:

```tsx
import { FilterParamsBar, type FilterDefinition, type FilterValues } from "@robomous/ui-core";
import { useState } from "react";

const filters: FilterDefinition[] = [
  {
    id: "status",
    label: "Status",
    multiple: true,
    options: [
      { value: "running", label: "Running" },
      { value: "paused", label: "Paused" },
      { value: "failed", label: "Failed" },
    ],
  },
  {
    id: "env",
    label: "Environment",
    options: [
      { value: "prod", label: "prod" },
      { value: "staging", label: "staging" },
    ],
  },
  {
    id: "type",
    label: "Robot type",
    multiple: true,
    options: [
      { value: "amr", label: "AMR" },
      { value: "arm", label: "Picking arm", short: "Arm" },
      { value: "sorter", label: "Sorter" },
    ],
  },
  {
    id: "zone",
    label: "Zone",
    multiple: true,
    options: [
      { value: "a", label: "A · Inbound", short: "A" },
      { value: "b", label: "B · Picking", short: "B" },
      { value: "c", label: "C · Packing", short: "C" },
    ],
  },
  {
    id: "battery",
    label: "Battery",
    multiple: true,
    options: [
      { value: "low", label: "Below 20 %", short: "<20 %" },
      { value: "mid", label: "20–60 %" },
      { value: "high", label: "Above 60 %", short: ">60 %" },
    ],
  },
];

/** A narrow row: what does not fit waits behind "+n", which edits or removes each in place. */
export default function Overflow() {
  const [values, setValues] = useState<FilterValues>({
    status: ["running", "paused"],
    env: "prod",
    type: ["amr", "arm"],
    zone: ["a", "b", "c"],
    battery: ["low"],
  });

  return (
    <div className="w-full max-w-[26rem] min-w-0 rounded-lg border border-dashed p-3">
      <FilterParamsBar filters={filters} values={values} onValuesChange={setValues} />
    </div>
  );
}
```

#### Uncontrolled

Without `values` the bar keeps its own state. Seed it with `defaultValues`, a map of filter id to
option value, and rename the button with `addLabel` when "Filter" is too generic. Use this when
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

/** Left to itself: `defaultValues` sets the starting tokens and `addLabel` renames the button. */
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

A `suggestion` draws a dashed token for a useful starting value, such as the one filter people
reach for first. It stays optional until pressed, then becomes an ordinary token. A suggestion
shows only while the row has room for it. Offer one or two, not every filter.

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

/** A `suggestion` draws a dashed token for a useful starting value; it applies only when pressed. */
export default function Suggestions() {
  const [values, setValues] = useState<FilterValues>({ priority: "medium" });

  return <FilterParamsBar filters={filters} values={values} onValuesChange={setValues} />;
}
```

#### Readonly filters

A `readonly` filter shows page context that cannot be changed or removed, such as the workspace
a list is scoped to. `note` explains why in a hover card on the token, so the reader knows where to
change it. Clear leaves it alone.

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

`useFilterParams` reads and writes only the parameters it is given, so removing a token never clears
unrelated page state, and it replaces the history entry rather than pushing one. Name the
`multiple` filters in its second argument and each is kept as one list, `?status=active,paused`.
Refresh or share the page and the filters stay. Try a filter here and look at the address bar.
Server-rendered, it has no filters until the client hydrates, then shows the address's, so the
markup always matches.

Demo `examples/catalog/src/demos/filter-params/url.tsx`:

```tsx
import {
  FilterParamsBar,
  filterValueList,
  useFilterParams,
  type FilterDefinition,
} from "@robomous/ui-core";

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
    multiple: true,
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

/**
 * `useFilterParams` keeps the bar in the URL: refresh or share the page and the filters stay.
 * Status holds several values, written as one list: `?status=active,paused`.
 */
export default function Url() {
  const [values, setValues] = useFilterParams(["status", "priority"], { multiple: ["status"] });
  const status = filterValueList(values.status);
  const shown = ITEMS.filter(
    (item) =>
      (!status.length || status.includes(item.status)) &&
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
`readFilterParams(searchParams, ids, { multiple })` returns the values of the ids you name, a list
for each id in `multiple`, and `writeFilterParams(searchParams, values, ids)` returns a copy with
those ids set (a list comma-separated), or removed when empty, and every other parameter left where
it was. This is React Router in Data Mode; the package imports no router, so `react-router` is your
dependency, not ours.

```ts
function readFilterParams(
  searchParams: Pick<URLSearchParams, "get">,
  ids: readonly string[],
  options?: { multiple?: readonly string[] },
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
const MULTIPLE = { multiple: ["status"] };

export function RunFilters() {
  const [searchParams, setSearchParams] = useSearchParams();
  return (
    <FilterParamsBar
      filters={filters}
      values={readFilterParams(searchParams, IDS, MULTIPLE)}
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
  const { status, model } = readFilterParams(new URL(request.url).searchParams, IDS, MULTIPLE);
  return { runs: await listRuns({ status, model }) };
}
```

`readFilterParams` only needs a `get` method, so a read-only `URLSearchParams`, such as the one
Next.js's `useSearchParams()` returns, is read as it is, and `writeFilterParams` takes a query
string as well (`searchParams.toString()`), then hands back a `URLSearchParams` for that router's
own navigation call. Never write the result with `history` directly. A value of a `multiple` filter
must not contain a comma, the list's separator.

Without a router, nothing else is needed: `useFilterParams` is these two helpers, the address bar
and a `popstate` listener.

### Guidelines

**Do**

- Use it on list pages where the active constraints should be visible, linkable and kept on refresh.
- Mark a filter `multiple` when people combine its values (statuses, zones); leave it single when one value is the only sensible choice (an environment).
- Keep filter labels to a word or two, and give long option labels a `short` for the token.
- Pass `resultSummary` so a removal is heard as well as seen.
- Pair it with `useFilterParams`, or with `readFilterParams` and `writeFilterParams` under a router, so a filtered view can be shared as a link.
- Show an empty state in the list when no row matches the filters.

**Don't**

- Don't use it for free-text search; use a `SearchInput` beside it.
- Don't offer a filter with only one option unless it is `readonly` context.
- Don't give every filter a `suggestion`; the dashed tokens become noise and push into "+n".
- Don't share one parameter id between two filters; each `id` owns its URL parameter.
- Don't call `useFilterParams` in an app whose router owns the URL; the router won't see the change.

### Accessibility

The row is an APG toolbar named "Filters": it takes one tab stop, and the arrow keys, Home and End
move between Filter, the tokens, "+n", the suggestions and Clear. Each token is a button named for
what it shows and then every value in full ("Zone A, B: A · Inbound, B · Picking"), so speech input
can say the words on screen, and described by how to use it.
Enter opens its editor; Delete or Backspace removes it, and focus moves to its neighbour, or to
Filter when none is left. Its × is a pointer target named "Remove Zone filter", outside the tab
order because the key does the same. "+n" is named for what it holds ("2 more filters"), and its
list is a listbox: Up and Down move, Enter edits a filter in place, Delete removes it and focus stays
in the list. Escape closes any overlay and returns focus to what opened it.

Opening Filter puts focus in its search. The value list reports which options are applied
(`aria-checked`) and how many match or that none do. Picking, removing and clearing are announced
politely ("Status filter set to Running, Paused."), and so is `resultSummary` once it settles. A
readonly token with a `note` has an info button named "Why Workspace is fixed" that opens its hover
card on keyboard focus and is described by the note. Motion is a 180 to 220 ms slide on transform
when tokens reflow, and a fade alone under reduced motion.

Every word the bar draws is a prop, for another language, and each defaults to the English above:
`aria-label`, `addLabel`, `filterByLabel`, `searchPlaceholder`, `noMatchesLabel`, `applyLabel`,
`editHint`, `touchHint`, `hiddenLabel`, `clearLabel`, `clearedLabel`, `backLabel`, `anyLabel`,
`pickOneLabel` and `pickAnyLabel`, and the functions `searchLabel`, `optionsLabel`, `removeLabel`,
`fixedLabel`, `editLabel`, `clearFilterLabel`, `filterRemovedLabel` and `filterSetLabel`, which take
the filter's label, and `matchCountLabel`, `moreLabel` and `removeAllLabel`, which take a count.

| Key | Action |
| --- | --- |
| Tab | Moves into and out of the row as one stop. |
| Arrow Left / Arrow Right, Home / End | Move between Filter, the tokens, +n and Clear. |
| Enter / Space | Opens Filter, a token's editor or the +n list. |
| Delete / Backspace | Removes the focused token; focus moves to its neighbour. |
| Arrow Down / Arrow Up | Move through the filters, the values or the hidden filters. |
| Enter | Opens a filter's values, or applies the highlighted value (again clears it). |
| Backspace | In an empty value search, steps back to the filters. |
| Escape | Closes the menu or list without changing anything and returns focus. |

## Related

- [SearchInput](search-input.md): A search field with the magnifier ahead, a clear button once there is text, Escape to clear, an optional ⌘K shortcut and a loading state.
- [Select](select.md): A listbox behind a button, with two trigger heights and a `multiline` mode for a value too long to clamp to one line.
- [Combobox](combobox.md): A filterable list behind a text input. State lives in bare `data-open` / `data-highlighted` attributes; the visuals are ours.
- [Table](table.md): A native table in a rounded card that is also its horizontal scroller, with hairlines between rows only. The header reads quieter than the data, and a TableFrame can seat it on a muted tray under a title.
